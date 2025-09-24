import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  limit,
  serverTimestamp 
} from 'firebase/firestore';
import { db } from '../config/firebase';
import toast from 'react-hot-toast';

class BillService {
  constructor() {
    this.collectionName = 'bills';
  }

  // Get user's bills collection reference
  getUserBillsCollection(userId) {
    return collection(db, 'users', userId, this.collectionName);
  }

  // Convert file to base64
  async fileToBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = error => reject(error);
    });
  }

  // Compress image before storing (to save Firestore space)
  async compressImage(file, maxWidth = 800, quality = 0.7) {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();
      
      img.onload = () => {
        // Calculate new dimensions
        let { width, height } = img;
        
        if (width > height) {
          if (width > maxWidth) {
            height = (height * maxWidth) / width;
            width = maxWidth;
          }
        } else {
          if (height > maxWidth) {
            width = (width * maxWidth) / height;
            height = maxWidth;
          }
        }
        
        canvas.width = width;
        canvas.height = height;
        
        // Draw and compress
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(resolve, 'image/jpeg', quality);
      };
      
      img.src = URL.createObjectURL(file);
    });
  }

  // Validate file size and type
  validateFile(file) {
    const maxSize = 5 * 1024 * 1024; // 5MB limit
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];
    
    if (file.size > maxSize) {
      throw new Error('File size should be less than 5MB');
    }
    
    if (!allowedTypes.includes(file.type)) {
      throw new Error('Only JPEG, PNG, and PDF files are allowed');
    }
    
    return true;
  }

  // Process file (compress images, convert to base64)
  async processFile(file) {
    try {
      this.validateFile(file);
      
      let processedFile = file;
      
      // Compress if it's an image
      if (file.type.startsWith('image/')) {
        processedFile = await this.compressImage(file);
      }
      
      // Convert to base64
      const base64Data = await this.fileToBase64(processedFile);
      
      return {
        data: base64Data,
        name: file.name,
        type: file.type,
        originalSize: file.size,
        compressedSize: processedFile.size || file.size,
        uploadedAt: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error processing file:', error);
      throw error;
    }
  }

  // Add new bill
  async addBill(userId, billData, file = null) {
    try {
      let billFileData = null;
      
      // Process file if provided
      if (file) {
        billFileData = await this.processFile(file);
      }

      const billsRef = this.getUserBillsCollection(userId);
      const docRef = await addDoc(billsRef, {
        ...billData,
        billFile: billFileData,
        timestamp: serverTimestamp(),
        createdAt: new Date().toISOString()
      });
      
      toast.success('Bill added successfully!');
      return docRef.id;
    } catch (error) {
      console.error('Error adding bill:', error);
      if (error.message.includes('File size') || error.message.includes('files are allowed')) {
        toast.error(error.message);
      } else {
        toast.error('Failed to add bill');
      }
      throw error;
    }
  }

  // Update existing bill
  async updateBill(userId, billId, billData, file = null) {
    try {
      let updateData = { ...billData };
      
      // Process new file if provided
      if (file) {
        const billFileData = await this.processFile(file);
        updateData.billFile = billFileData;
      }

      const billRef = doc(db, 'users', userId, this.collectionName, billId);
      await updateDoc(billRef, {
        ...updateData,
        updatedAt: new Date().toISOString()
      });
      
      toast.success('Bill updated successfully!');
    } catch (error) {
      console.error('Error updating bill:', error);
      if (error.message.includes('File size') || error.message.includes('files are allowed')) {
        toast.error(error.message);
      } else {
        toast.error('Failed to update bill');
      }
      throw error;
    }
  }

  // Delete bill
  async deleteBill(userId, billId) {
    try {
      const billRef = doc(db, 'users', userId, this.collectionName, billId);
      await deleteDoc(billRef);
      
      toast.success('Bill deleted successfully!');
    } catch (error) {
      console.error('Error deleting bill:', error);
      toast.error('Failed to delete bill');
      throw error;
    }
  }

  // Get all bills for user
  async getAllBills(userId) {
    try {
      const billsRef = this.getUserBillsCollection(userId);
      const q = query(billsRef, orderBy('createdAt', 'desc'));
      const querySnapshot = await getDocs(q);
      
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      console.error('Error fetching bills:', error);
      toast.error('Failed to fetch bills');
      throw error;
    }
  }

  // Get recent bills
  async getRecentBills(userId, limitCount = 5) {
    try {
      const billsRef = this.getUserBillsCollection(userId);
      const q = query(
        billsRef, 
        orderBy('createdAt', 'desc'), 
        limit(limitCount)
      );
      const querySnapshot = await getDocs(q);
      
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      console.error('Error fetching recent bills:', error);
      throw error;
    }
  }

  // Get bills by date range
  async getBillsByDateRange(userId, startDate, endDate) {
    try {
      const billsRef = this.getUserBillsCollection(userId);
      const q = query(
        billsRef,
        where('createdAt', '>=', startDate),
        where('createdAt', '<=', endDate),
        orderBy('createdAt', 'desc')
      );
      const querySnapshot = await getDocs(q);
      
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      console.error('Error fetching bills by date range:', error);
      throw error;
    }
  }

  // Get bills by status
  async getBillsByStatus(userId, status) {
    try {
      const billsRef = this.getUserBillsCollection(userId);
      const q = query(
        billsRef,
        where('paymentStatus', '==', status),
        orderBy('createdAt', 'desc')
      );
      const querySnapshot = await getDocs(q);
      
      return querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      console.error('Error fetching bills by status:', error);
      throw error;
    }
  }

  // Get bill by ID
  async getBillById(userId, billId) {
    try {
      const bills = await this.getAllBills(userId);
      return bills.find(bill => bill.id === billId);
    } catch (error) {
      console.error('Error fetching bill by ID:', error);
      throw error;
    }
  }

  // Get file URL from bill (for displaying)
  getFileUrl(bill) {
    if (bill.billFile && bill.billFile.data) {
      return bill.billFile.data; // This is the base64 data URL
    }
    return null;
  }

  // Get file info
  getFileInfo(bill) {
    if (bill.billFile) {
      return {
        name: bill.billFile.name,
        type: bill.billFile.type,
        originalSize: bill.billFile.originalSize,
        compressedSize: bill.billFile.compressedSize,
        uploadedAt: bill.billFile.uploadedAt
      };
    }
    return null;
  }

  // Download file (convert base64 back to downloadable file)
  downloadFile(bill) {
    if (!bill.billFile || !bill.billFile.data) {
      toast.error('No file available for download');
      return;
    }

    try {
      const link = document.createElement('a');
      link.href = bill.billFile.data;
      link.download = bill.billFile.name || `bill-${bill.month}.${bill.billFile.type.split('/')[1]}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast.success('File downloaded successfully!');
    } catch (error) {
      console.error('Error downloading file:', error);
      toast.error('Failed to download file');
    }
  }

  // Get storage usage stats
  async getStorageStats(userId) {
    try {
      const bills = await this.getAllBills(userId);
      
      let totalFiles = 0;
      let totalSize = 0;
      let imageFiles = 0;
      let pdfFiles = 0;

      bills.forEach(bill => {
        if (bill.billFile) {
          totalFiles++;
          totalSize += bill.billFile.compressedSize || 0;
          
          if (bill.billFile.type.startsWith('image/')) {
            imageFiles++;
          } else if (bill.billFile.type === 'application/pdf') {
            pdfFiles++;
          }
        }
      });

      return {
        totalFiles,
        totalSize,
        totalSizeMB: (totalSize / (1024 * 1024)).toFixed(2),
        imageFiles,
        pdfFiles,
        averageFileSize: totalFiles > 0 ? (totalSize / totalFiles) : 0
      };
    } catch (error) {
      console.error('Error getting storage stats:', error);
      return {
        totalFiles: 0,
        totalSize: 0,
        totalSizeMB: '0.00',
        imageFiles: 0,
        pdfFiles: 0,
        averageFileSize: 0
      };
    }
  }
}

const billService = new BillService();
export default billService;
