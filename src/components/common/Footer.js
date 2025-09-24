import React from 'react';
import { 
  HeartIcon,
  EnvelopeIcon,
  CodeBracketIcon
} from '@heroicons/react/24/solid';
import {
  ChatBubbleLeftRightIcon,
  UserIcon
} from '@heroicons/react/24/outline';

const Footer = () => {
  return (
    <footer className="bg-white border-t border-gray-200 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Contact Section */}
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Get In Touch 📞</h2>
          <p className="text-gray-600 mb-8 max-w-2xl mx-auto">
            Have questions about the app or want to collaborate? Feel free to reach out through any of these platforms!
          </p>
          
          {/* Contact Links */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto mb-12">
            {/* Instagram */}
            <a
              href="https://www.instagram.com/priyansh__.86/"
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col items-center p-6 bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl hover:from-purple-100 hover:to-pink-100 transition-all duration-300 transform hover:scale-105 border border-gray-200 hover:border-purple-300"
            >
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center mb-3 group-hover:shadow-lg transition-shadow">
                <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                </svg>
              </div>
              <span className="text-sm font-medium text-gray-700 group-hover:text-purple-700 transition-colors">Instagram</span>
            </a>

            {/* Telegram */}
            <a
              href="https://t.me/priyansh_dev"
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col items-center p-6 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl hover:from-blue-100 hover:to-cyan-100 transition-all duration-300 transform hover:scale-105 border border-gray-200 hover:border-blue-300"
            >
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center mb-3 group-hover:shadow-lg transition-shadow">
                <ChatBubbleLeftRightIcon className="w-6 h-6 text-white" />
              </div>
              <span className="text-sm font-medium text-gray-700 group-hover:text-blue-700 transition-colors">Telegram</span>
            </a>

            {/* GitHub */}
            <a
              href="https://github.com/priyansh-86"
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col items-center p-6 bg-gradient-to-br from-gray-50 to-slate-50 rounded-xl hover:from-gray-100 hover:to-slate-100 transition-all duration-300 transform hover:scale-105 border border-gray-200 hover:border-gray-400"
            >
              <div className="w-12 h-12 bg-gradient-to-br from-gray-700 to-slate-700 rounded-xl flex items-center justify-center mb-3 group-hover:shadow-lg transition-shadow">
                <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                </svg>
              </div>
              <span className="text-sm font-medium text-gray-700 group-hover:text-gray-900 transition-colors">GitHub</span>
            </a>

            {/* Email */}
            <a
              href="mailto:priyanshrajbhar499@gmail.com"
              className="group flex flex-col items-center p-6 bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl hover:from-green-100 hover:to-emerald-100 transition-all duration-300 transform hover:scale-105 border border-gray-200 hover:border-green-300"
            >
              <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl flex items-center justify-center mb-3 group-hover:shadow-lg transition-shadow">
                <EnvelopeIcon className="w-6 h-6 text-white" />
              </div>
              <span className="text-sm font-medium text-gray-700 group-hover:text-green-700 transition-colors">Email</span>
            </a>
          </div>

          {/* Portfolio Link */}
          <div className="mb-8">
            <a
              href="https://priyanshrajbhar.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl font-medium text-lg"
            >
              <UserIcon className="w-6 h-6 mr-3" />
              View My Portfolio
              <CodeBracketIcon className="w-6 h-6 ml-3" />
            </a>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-gray-200 pt-8">
          <div className="text-center">
            {/* Made with Love */}
            <p className="text-lg text-gray-600 mb-2">
              Made with{' '}
              <HeartIcon className="w-5 h-5 text-red-500 inline mx-1 animate-pulse" />
              {' '}by{' '}
              <span className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 animate-gradient-x">
                PRIYANSH
              </span>
            </p>
            
            {/* Copyright */}
            <p className="text-sm text-gray-500">
              © {new Date().getFullYear()} ElectroBill. All rights reserved.
            </p>

            {/* Tech Stack */}
            <div className="mt-4 flex justify-center items-center space-x-4 text-xs text-gray-400">
              <span className="flex items-center">
                <span className="w-2 h-2 bg-blue-500 rounded-full mr-1"></span>
                React
              </span>
              <span className="flex items-center">
                <span className="w-2 h-2 bg-orange-500 rounded-full mr-1"></span>
                Firebase
              </span>
              <span className="flex items-center">
                <span className="w-2 h-2 bg-cyan-500 rounded-full mr-1"></span>
                Tailwind CSS
              </span>
              <span className="flex items-center">
                <span className="w-2 h-2 bg-black rounded-full mr-1"></span>
                Vercel
              </span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
