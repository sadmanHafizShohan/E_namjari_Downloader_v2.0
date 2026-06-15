/**
 * Integrity Verification System
 * Ensures code hasn't been modified since deployment
 */

class IntegrityVerifier {
  constructor() {
    this.fileHashes = {};
    this.verificationStatus = {};
  }

  /**
   * Store hash of a file
   */
  registerFile(filename, hash) {
    this.fileHashes[filename] = hash;
  }

  /**
   * Register multiple files at once
   */
  registerFiles(hashMap) {
    Object.assign(this.fileHashes, hashMap);
  }

  /**
   * Verify file integrity
   */
  async verifyFile(filename, content) {
    if (!this.fileHashes[filename]) {
      console.warn(`⚠️ No hash found for ${filename}`);
      return null;
    }

    const currentHash = await this.calculateHash(content);
    const isValid = currentHash === this.fileHashes[filename];
    
    this.verificationStatus[filename] = {
      valid: isValid,
      expectedHash: this.fileHashes[filename],
      actualHash: currentHash,
      timestamp: new Date().toISOString()
    };

    return isValid;
  }

  /**
   * Calculate SHA-256 hash
   */
  async calculateHash(content) {
    const encoder = new TextEncoder();
    const data = encoder.encode(content);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }

  /**
   * Get verification report
   */
  getReport() {
    return {
      timestamp: new Date().toISOString(),
      filesVerified: Object.keys(this.verificationStatus).length,
      allValid: Object.values(this.verificationStatus).every(s => s.valid),
      details: this.verificationStatus
    };
  }

  /**
   * Verify all registered files
   */
  async verifyAll(fileContents) {
    const results = {};

    for (const [filename, hash] of Object.entries(this.fileHashes)) {
      if (fileContents[filename]) {
        results[filename] = await this.verifyFile(filename, fileContents[filename]);
      }
    }

    return results;
  }

  /**
   * Monitor for runtime modifications
   */
  monitorForChanges(filename, content) {
    let lastHash = null;

    return async () => {
      const currentHash = await this.calculateHash(content);
      
      if (lastHash && currentHash !== lastHash) {
        console.error(`❌ CODE MODIFICATION DETECTED in ${filename}`);
        return false;
      }

      lastHash = currentHash;
      return true;
    };
  }
}

const integrityVerifier = new IntegrityVerifier();
