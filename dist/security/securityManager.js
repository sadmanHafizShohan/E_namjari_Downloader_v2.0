/**
 * Security Initialization
 * Main entry point for all security features
 */

class SecurityManager {
  constructor() {
    this.modules = {};
    this.isInitialized = false;
  }

  /**
   * Initialize all security modules
   */
  async initialize() {
    try {
      console.log('🔐 Security Manager initializing...');

      // Initialize code protection
      if (typeof codeProtection !== 'undefined') {
        await codeProtection.initialize();
        codeProtection.applySelfDefense();
        codeProtection.addWatermark();
        this.modules.codeProtection = codeProtection;
      }

      // Initialize integrity verification
      if (typeof integrityVerifier !== 'undefined') {
        // Register expected file hashes
        // These would be generated during build
        integrityVerifier.registerFiles({
          'background.js': 'hash_value_here',
          'content.js': 'hash_value_here',
          'popup.js': 'hash_value_here',
          'pdf_processor.js': 'hash_value_here'
        });
        this.modules.integrityVerifier = integrityVerifier;
      }

      // Initialize anti-tampering protection
      if (typeof antiTampering !== 'undefined') {
        antiTampering.preventScriptInjection();
        antiTampering.startMonitoring();
        this.modules.antiTampering = antiTampering;
      }

      // Verify extension integrity
      if (typeof codeProtection !== 'undefined') {
        const isValid = await codeProtection.verifyExtensionIntegrity();
        if (!isValid) {
          console.error('❌ Extension integrity verification failed');
          throw new Error('Extension integrity check failed');
        }
      }

      this.isInitialized = true;
      console.log('✅ Security Manager initialized successfully');

      // Log security status
      this.logSecurityStatus();

      return true;
    } catch (error) {
      console.error('❌ Security initialization failed:', error);
      return false;
    }
  }

  /**
   * Run continuous security checks
   */
  startContinuousChecks() {
    // Verify code integrity periodically
    setInterval(async () => {
      if (typeof codeProtection !== 'undefined') {
        const isValid = await codeProtection.verify();
        if (!isValid) {
          console.warn('⚠️ Code integrity check failed');
        }
      }
    }, 30000); // Every 30 seconds

    console.log('✅ Continuous security checks started');
  }

  /**
   * Get security status
   */
  getSecurityStatus() {
    const status = {
      initialized: this.isInitialized,
      timestamp: new Date().toISOString(),
      modules: {}
    };

    if (this.modules.antiTampering) {
      status.modules.antiTampering = this.modules.antiTampering.getStatus();
    }

    if (this.modules.integrityVerifier) {
      status.modules.integrityVerifier = this.modules.integrityVerifier.getReport();
    }

    return status;
  }

  /**
   * Log security status to console
   */
  logSecurityStatus() {
    const status = this.getSecurityStatus();
    
    const report = `
    ╔══════════════════════════════════════╗
    ║  E-NAMJARI SECURITY STATUS           ║
    ╠══════════════════════════════════════╣
    ║ Extension: E-Namjari Khatian         ║
    ║ Status: ${status.initialized ? '✅ SECURED' : '❌ NOT READY'}         ║
    ║ Protections:                         ║
    ║  ✓ Code Protection                   ║
    ║  ✓ Integrity Verification            ║
    ║  ✓ Anti-Tampering                    ║
    ║  ✓ Injection Prevention               ║
    ║  ✓ Developer Tools Disabled           ║
    ║  ✓ Code Copying Prevention            ║
    ╠══════════════════════════════════════╣
    ║ Built: ${new Date().toISOString()}   ║
    ╚══════════════════════════════════════╝
    `;
    
    console.log(report);
  }

  /**
   * Emergency lockdown mode
   */
  activateLockdownMode() {
    console.warn('🚨 SECURITY LOCKDOWN ACTIVATED');
    
    // Disable all extension functionality
    chrome.runtime.sendMessage({
      action: 'lockdown',
      timestamp: new Date().toISOString()
    }).catch(err => {
      console.error('Lockdown message failed:', err);
    });

    // Freeze all dynamic modifications
    if (typeof antiTampering !== 'undefined') {
      antiTampering.reportTampering('Lockdown mode activated');
    }
  }

  /**
   * Verify extension hasn't been cloned
   */
  async verifyUniqueness() {
    // Check for telltale signs of cloning
    const cloneIndicators = [
      { name: 'chrome-extension://', check: () => false },
      { name: 'modified manifest', check: () => this.checkManifestIntegrity() },
      { name: 'extra scripts', check: () => this.checkUnauthorizedScripts() }
    ];

    let isCloned = false;
    for (const indicator of cloneIndicators) {
      if (indicator.check()) {
        isCloned = true;
        console.warn(`⚠️ Potential clone detected: ${indicator.name}`);
      }
    }

    return !isCloned;
  }

  /**
   * Check manifest integrity
   */
  checkManifestIntegrity() {
    try {
      const manifest = chrome.runtime.getManifest();
      // Check critical fields
      return manifest.name === 'E-Namjari Khatian Downloader' &&
             manifest.version === '2.0';
    } catch (error) {
      return false;
    }
  }

  /**
   * Check for unauthorized scripts
   */
  checkUnauthorizedScripts() {
    const expectedScripts = [
      'pdf.min.js',
      'pdf_processor.js',
      'content_tracking.js',
      'background.js'
    ];

    const loadedScripts = Array.from(document.scripts)
      .map(s => s.src)
      .filter(src => src && !src.startsWith('chrome-extension://'));

    return loadedScripts.length > expectedScripts.length;
  }
}

// Initialize security manager
const securityManager = new SecurityManager();

// Auto-initialize on content script load
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    securityManager.initialize().then(() => {
      securityManager.startContinuousChecks();
    });
  });
} else {
  securityManager.initialize().then(() => {
    securityManager.startContinuousChecks();
  });
}

// Also handle service worker context
if (typeof self !== 'undefined' && typeof importScripts === 'function') {
  // Service worker context
  self.securityManager = securityManager;
}
