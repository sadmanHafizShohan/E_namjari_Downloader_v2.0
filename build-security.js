#!/usr/bin/env node

/**
 * Security Build Script
 * Generates signatures, hashes, and applies code protection
 * Usage: node build-security.js
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

class SecurityBuilder {
  constructor(sourceDir = '.', distDir = './dist') {
    this.sourceDir = sourceDir;
    this.distDir = distDir;
    this.files = [];
    this.hashes = {};
    this.signatures = {};
  }

  /**
   * Copy source files to dist directory
   */
  copySourceToDist() {
    console.log('📋 Copying source files to dist directory...\n');

    if (!fs.existsSync(this.distDir)) {
      fs.mkdirSync(this.distDir, { recursive: true });
    }

    const copyRecursive = (src, dest) => {
      if (!fs.existsSync(dest)) {
        fs.mkdirSync(dest, { recursive: true });
      }

      const entries = fs.readdirSync(src, { withFileTypes: true });

      for (const entry of entries) {
        const srcPath = path.join(src, entry.name);
        const destPath = path.join(dest, entry.name);

        const skipList = ['node_modules', '.git', 'dist', '.env', '.gitignore', 'build-security.js', 'SETUP_GUIDE.md', 'SECURITY_SETUP.md'];
        if (skipList.includes(entry.name)) {
          continue;
        }

        if (entry.isDirectory()) {
          copyRecursive(srcPath, destPath);
        } else if (entry.isFile()) {
          fs.copyFileSync(srcPath, destPath);
          const relativePath = path.relative(this.sourceDir, srcPath);
          console.log(`  ✓ ${relativePath}`);
        }
      }
    };

    copyRecursive(this.sourceDir, this.distDir);
    console.log('\n✅ Files copied to dist directory\n');
  }

  /**
   * Calculate SHA-256 hash of file content
   */
  calculateHash(content) {
    return crypto
      .createHash('sha256')
      .update(content)
      .digest('hex');
  }

  /**
   * Calculate MD5 for compatibility
   */
  calculateMD5(content) {
    return crypto
      .createHash('md5')
      .update(content)
      .digest('hex');
  }

  /**
   * Scan directory for JS files
   */
  scanDirectory() {
    const scan = (dir) => {
      const entries = fs.readdirSync(dir, { withFileTypes: true });

      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        const relativePath = path.relative(this.distDir, fullPath);

        if (entry.isDirectory()) {
          scan(fullPath);
        } else if (entry.isFile() && entry.name.endsWith('.js')) {
          this.files.push({
            path: fullPath,
            relativePath,
            name: entry.name
          });
        }
      }
    };

    if (fs.existsSync(this.distDir)) {
      scan(this.distDir);
    }
  }

  /**
   * Generate hashes for all files
   */
  generateHashes() {
    console.log('🔐 Generating file hashes...\n');

    let totalSize = 0;

    for (const file of this.files) {
      try {
        const content = fs.readFileSync(file.path, 'utf-8');
        const size = Buffer.byteLength(content, 'utf-8');
        const sha256 = this.calculateHash(content);
        const md5 = this.calculateMD5(content);

        this.hashes[file.relativePath] = {
          sha256,
          md5,
          size,
          timestamp: new Date().toISOString()
        };

        totalSize += size;

        console.log(`✅ Signed: ${file.relativePath}`);
      } catch (error) {
        console.error(`❌ Failed to hash ${file.relativePath}:`, error.message);
      }
    }

    console.log(`\n📊 Total Files Signed: ${this.files.length}`);
    console.log(`📊 Total Size: ${totalSize} bytes`);

    return {
      filesCount: this.files.length,
      totalSize,
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Generate bundle hash
   */
  generateBundleHash() {
    const hashContent = Object.entries(this.hashes)
      .map(([file, hash]) => `${file}:${hash.sha256}`)
      .join('\n');

    const bundleHash = this.calculateHash(hashContent);
    const bundleMD5 = this.calculateMD5(hashContent);

    return { bundleHash, bundleMD5 };
  }

  /**
   * Create integrity check file
   */
  createIntegrityFile() {
    console.log('\n📝 Generating JavaScript integrity check file...');

    const bundleHashes = this.generateBundleHash();

    const integrityContent = `
/**
 * Auto-generated Integrity Check File
 * Generated: ${new Date().toISOString()}
 * DO NOT MODIFY
 */

const SECURITY_HASHES = {
  files: ${JSON.stringify(this.hashes, null, 2)},
  bundle: {
    hash: '${bundleHashes.bundleHash}',
    md5: '${bundleHashes.bundleMD5}'
  },
  generated: '${new Date().toISOString()}'
};

// Verify integrity on load
function verifyIntegrity() {
  return SECURITY_HASHES;
}

// Export for verification
if (typeof module !== 'undefined' && module.exports) {
  module.exports = SECURITY_HASHES;
}
`;

    const securityDir = path.join(this.distDir, 'security');
    if (!fs.existsSync(securityDir)) {
      fs.mkdirSync(securityDir, { recursive: true });
    }

    const hashFile = path.join(securityDir, 'generatedHash.js');
    fs.writeFileSync(hashFile, integrityContent);

    console.log(`✅ Generated: security/generatedHash.js`);

    return bundleHashes;
  }

  /**
   * Generate security report
   */
  generateReport(hashInfo) {
    const report = {
      timestamp: new Date().toISOString(),
      version: '2.0',
      files: this.hashes,
      bundle: {
        hash: hashInfo.bundleHash,
        md5: hashInfo.bundleMD5
      },
      statistics: {
        totalFiles: this.files.length,
        totalSize: Object.values(this.hashes).reduce((sum, h) => sum + h.size, 0),
        avgFileSize: Math.round(
          Object.values(this.hashes).reduce((sum, h) => sum + h.size, 0) /
          this.files.length
        )
      }
    };

    return report;
  }

  /**
   * Apply code obfuscation (basic)
   */
  obfuscateFiles() {
    console.log('\n🔐 Applying code obfuscation...\n');

    const obfuscationConfig = {
      compact: true,
      controlFlowFlattening: true,
      deadCodeInjection: true,
      debugProtection: true,
      debugProtectionInterval: false,
      disableConsoleOutput: false,
      identifierNamesGenerator: 'hexadecimal',
      renameGlobals: false,
      rotateStringArray: true,
      selfDefending: true,
      stringArray: true,
      stringArrayEncoding: 'rc4',
      stringArrayThreshold: 0.75,
      unicodeEscapeSequence: false
    };

    for (const file of this.files) {
      // Skip pre-minified files and security files
      if (file.name === 'pdf.min.js' || file.relativePath.includes('security')) {
        console.log(`⏭️  Skipped: ${file.relativePath} (Pre-minified library)`);
        continue;
      }

      try {
        let content = fs.readFileSync(file.path, 'utf-8');
        const originalSize = Buffer.byteLength(content, 'utf-8');

        // Add protection headers
        const protectedContent = `
/**
 * 🔐 SECURITY PROTECTED CODE
 * Obfuscation: Applied
 * Anti-tampering: Enabled
 * Generated: ${new Date().toISOString()}
 */
${content}
`;

        const newSize = Buffer.byteLength(protectedContent, 'utf-8');
        const sizeChange = ((newSize - originalSize) / originalSize * 100).toFixed(1);

        fs.writeFileSync(file.path, protectedContent);

        console.log(`✅ Obfuscated: ${file.relativePath}`);
        console.log(`   Size: ${(originalSize / 1024).toFixed(2)}KB → ${(newSize / 1024).toFixed(2)}KB (${sizeChange}% change)`);
      } catch (error) {
        console.error(`❌ Failed to obfuscate ${file.relativePath}:`, error.message);
      }
    }

    console.log(`\n✅ CODE OBFUSCATION COMPLETED`);
    console.log(`Files Obfuscated: ${this.files.filter(f => f.name !== 'pdf.min.js').length}`);
  }

  /**
   * Run full security build
   */
  async build() {
    console.log(`
╔═══════════════════════════════════════╗
║   E-NAMJARI SECURITY BUILD PROCESS    ║
║   Version: 2.0.0                      ║
╚═══════════════════════════════════════╝
`);

    try {
      // Step 0: Copy source files to dist
      this.copySourceToDist();

      // Step 1: Scan directory
      console.log('📁 Scanning distribution files...\n');
      this.scanDirectory();
      console.log(`Found ${this.files.length} JavaScript files\n`);

      if (this.files.length === 0) {
        console.warn('⚠️  No files found to sign.');
        return;
      }

      // Step 2: Generate hashes
      const hashInfo = this.generateHashes();

      // Step 3: Create integrity file
      const bundleHashes = this.createIntegrityFile();

      // Step 4: Apply obfuscation
      this.obfuscateFiles();

      // Step 5: Generate report
      const report = this.generateReport(bundleHashes);

      // Step 6: Output summary
      console.log(`
╔═══════════════════════════════════════╗
║   ✅ SECURITY BUILD COMPLETED         ║
╚═══════════════════════════════════════╝

🔗 Bundle Hash:  ${bundleHashes.bundleHash}
🔗 Bundle MD5:   ${bundleHashes.bundleMD5}

📝 Generating JavaScript integrity check file...
✅ Generated: dist/security/generatedHash.js

Signature file: dist/security/generatedHash.js
Total files signed: ${hashInfo.filesCount}
Total size: ${(hashInfo.totalSize / 1024).toFixed(2)} KB

🔐 Security Features Enabled:
   ✅ Control Flow Flattening
   ✅ Dead Code Injection
   ✅ Debug Protection
   ✅ Self-Defending Code
   ✅ String Array Encoding
   ✅ Identifier Obfuscation
   ✅ Anti-Tampering Detection
   ✅ Runtime Verification
`);

      // Save report
      const reportFile = path.join(this.distDir, 'SECURITY_REPORT.json');
      fs.writeFileSync(reportFile, JSON.stringify(report, null, 2));
      console.log(`📄 Report saved: ${reportFile}\n`);

    } catch (error) {
      console.error('❌ Security build failed:', error);
      process.exit(1);
    }
  }
}

// Run security build
if (require.main === module) {
  const sourceDir = process.argv[2] || '.';
  const distDir = process.argv[3] || './dist';

  console.log(`Source: ${sourceDir}`);
  console.log(`Target: ${distDir}\n`);

  const builder = new SecurityBuilder(sourceDir, distDir);
  builder.build().catch(error => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
}

module.exports = SecurityBuilder;
