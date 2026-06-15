/**
 * Code Protection Module
 * Prevents code theft, modification, and unauthorized access
 */

class CodeProtection {
  constructor() {
    this.initialized = false;
    this.codeSignature = null;
    this.integrityChecks = new Map();
  }

  /**
   * Generate file hash for integrity verification
   */
  async generateHash(content) {
    const encoder = new TextEncoder();
    const data = encoder.encode(content);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }

  /**
   * Initialize protection and verify code integrity
   */
  async initialize() {
    try {
      const scripts = document.querySelectorAll('script');
      
      for (const script of scripts) {
        if (script.src) {
          const response = await fetch(script.src);
          const content = await response.text();
          const hash = await this.generateHash(content);
          this.integrityChecks.set(script.src, hash);
        }
      }
      
      this.initialized = true;
      console.log('✅ Code Protection initialized');
      return true;
    } catch (error) {
      console.error('❌ Code Protection initialization failed:', error);
      return false;
    }
  }

  /**
   * Verify code hasn't been tampered with
   */
  async verify() {
    if (!this.initialized) {
      console.warn('⚠️ Code Protection not initialized');
      return false;
    }

    let allValid = true;

    for (const [scriptSrc, originalHash] of this.integrityChecks) {
      try {
        const response = await fetch(scriptSrc);
        const content = await response.text();
        const currentHash = await this.generateHash(content);

        if (currentHash !== originalHash) {
          console.error(`❌ TAMPERING DETECTED: ${scriptSrc}`);
          allValid = false;
        }
      } catch (error) {
        console.error(`❌ Verification failed for ${scriptSrc}:`, error);
        allValid = false;
      }
    }

    return allValid;
  }

  /**
   * Disable developer tools and console access
   */
  disableDevTools() {
    // Disable console
    Object.defineProperty(window, 'console', {
      get() {
        throw new Error('Developer tools are disabled');
      }
    });

    // Detect dev tools opening
    const devtoolsThreshold = 160;
    setInterval(() => {
      if (window.outerWidth - window.innerWidth > devtoolsThreshold ||
          window.outerHeight - window.innerHeight > devtoolsThreshold) {
        console.clear();
        window.location.href = 'about:blank';
      }
    }, 500);

    // Keyboard shortcuts blocking
    document.addEventListener('keydown', (e) => {
      if (e.ctrlKey && e.shiftKey && e.key === 'I') e.preventDefault();
      if (e.ctrlKey && e.shiftKey && e.key === 'K') e.preventDefault();
      if (e.ctrlKey && e.shiftKey && e.key === 'J') e.preventDefault();
      if (e.key === 'F12') e.preventDefault();
    });
  }

  /**
   * Prevent code cloning and copying
   */
  preventCodeCopying() {
    // Disable right-click context menu
    document.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      return false;
    });

    // Disable text selection
    document.addEventListener('selectstart', (e) => {
      e.preventDefault();
      return false;
    });

    // Disable copy event
    document.addEventListener('copy', (e) => {
      e.preventDefault();
      return false;
    });

    // Disable drag events
    document.addEventListener('dragstart', (e) => {
      e.preventDefault();
      return false;
    });

    // Prevent element inspection
    if (typeof DevTools !== 'undefined') {
      DevTools.close();
    }
  }

  /**
   * Apply runtime self-defense
   */
  applySelfDefense() {
    // Obfuscate critical functions
    const originalFetch = window.fetch;
    window.fetch = function(...args) {
      // Log and validate requests (optional)
      return originalFetch.apply(this, args);
    };

    // Monitor function modifications
    const originalDefineProperty = Object.defineProperty;
    Object.defineProperty = function(obj, prop, descriptor) {
      if (obj === window && (prop === 'fetch' || prop === 'XMLHttpRequest')) {
        console.warn(`⚠️ Attempt to modify ${prop} detected`);
        return false;
      }
      return originalDefineProperty.call(this, obj, prop, descriptor);
    };

    // Freeze critical objects
    Object.freeze(Object.prototype);
    Object.freeze(Function.prototype);
  }

  /**
   * Add watermark to code
   */
  addWatermark() {
    const watermark = `
      /* 
        ╔═══════════════════════════════════╗
        ║  E-NAMJARI SECURITY PROTECTED     ║
        ║  Unauthorized copying forbidden   ║
        ║  License: PROPRIETARY             ║
        ║  Built: ${new Date().toISOString()}  ║
        ╚═══════════════════════════════════╝
      */
    `;
    
    // Store watermark in page
    window.__WATERMARK__ = watermark;
    
    return watermark;
  }

  /**
   * Verify extension integrity
   */
  async verifyExtensionIntegrity() {
    try {
      const manifest = await fetch(chrome.runtime.getURL('manifest.json'));
      const manifestData = await manifest.json();
      
      // Verify version matches
      if (manifestData.version !== chrome.runtime.getManifest().version) {
        console.error('❌ Extension integrity check failed');
        return false;
      }

      return true;
    } catch (error) {
      console.error('❌ Extension integrity verification error:', error);
      return false;
    }
  }

  /**
   * Report suspicious activity
   */
  reportSuspiciousActivity(activity) {
    const report = {
      timestamp: new Date().toISOString(),
      activity,
      userAgent: navigator.userAgent,
      url: window.location.href
    };

    // Send to backend/logging service (optional)
    console.warn('⚠️ Suspicious Activity:', report);
  }
}

// Export for use
const codeProtection = new CodeProtection();

// Auto-initialize on load
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    codeProtection.initialize();
  });
} else {
  codeProtection.initialize();
}
