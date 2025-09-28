#!/usr/bin/env node

// Simple test script to verify the Comet AI Browser setup
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('🚀 Comet AI Browser - Setup Verification\n');

// Check required files
const requiredFiles = [
  'package.json',
  'electron/main.js',
  'electron/preload.js',
  'server/index.js',
  'server/storage.js',
  'src/main.jsx',
  'src/components/App.jsx',
  'src/styles/global.css',
  'index.html',
  'vite.config.js',
  '.env',
  'README.md'
];

console.log('📁 Checking required files...');
let allFilesExist = true;

requiredFiles.forEach(file => {
  const filePath = path.join(__dirname, file);
  if (fs.existsSync(filePath)) {
    console.log(`✅ ${file}`);
  } else {
    console.log(`❌ ${file} - MISSING`);
    allFilesExist = false;
  }
});

// Check package.json dependencies
console.log('\n📦 Checking dependencies...');
try {
  const packageJson = JSON.parse(fs.readFileSync(path.join(__dirname, 'package.json'), 'utf8'));
  
  const requiredDeps = [
    '@google/generative-ai',
    'react',
    'react-dom',
    'express',
    'better-sqlite3'
  ];
  
  const requiredDevDeps = [
    'electron',
    'vite',
    '@vitejs/plugin-react',
    'electron-builder'
  ];
  
  requiredDeps.forEach(dep => {
    if (packageJson.dependencies && packageJson.dependencies[dep]) {
      console.log(`✅ ${dep} (${packageJson.dependencies[dep]})`);
    } else {
      console.log(`❌ ${dep} - MISSING from dependencies`);
      allFilesExist = false;
    }
  });
  
  requiredDevDeps.forEach(dep => {
    if (packageJson.devDependencies && packageJson.devDependencies[dep]) {
      console.log(`✅ ${dep} (${packageJson.devDependencies[dep]})`);
    } else {
      console.log(`❌ ${dep} - MISSING from devDependencies`);
      allFilesExist = false;
    }
  });
  
} catch (error) {
  console.log('❌ Error reading package.json:', error.message);
  allFilesExist = false;
}

// Check environment file
console.log('\n🔐 Checking environment configuration...');
try {
  const envContent = fs.readFileSync(path.join(__dirname, '.env'), 'utf8');
  if (envContent.includes('GEMINI_API_KEY=')) {
    console.log('✅ .env file exists with GEMINI_API_KEY');
  } else {
    console.log('❌ .env file missing GEMINI_API_KEY');
    allFilesExist = false;
  }
} catch (error) {
  console.log('❌ .env file not found');
  allFilesExist = false;
}

// Final result
console.log('\n' + '='.repeat(50));
if (allFilesExist) {
  console.log('🎉 Setup verification PASSED!');
  console.log('\nNext steps:');
  console.log('1. Run: npm start');
  console.log('2. Open the Electron app');
  console.log('3. Test AI features with your Gemini API key');
  console.log('\nFor production build: npm run build');
} else {
  console.log('❌ Setup verification FAILED!');
  console.log('Please fix the missing files/dependencies above.');
}
console.log('='.repeat(50));
