/**
 * Anti-Tampering Protection
 * Detects and prevents code modifications
 */

class AntiTamperingProtection {
  constructor() {
    this.protectedFunctions = new Map();
    this.monitoringActive = false;
  }

  /**
   * Protect a critical function from modification
   */
  protectFunction(functionName, originalFunction) {
    // Store original function reference
    this.protectedFunctions.set(functionName, {
      original: originalFunction,
      calls: 0,
      lastCalled: null
    });

    // Create wrapper with tamper detection
    return (...args) => {
      const funcInfo = this.protectedFunctions.get(functionName);
      funcInfo.calls++;
      funcInfo.lastCalled = new Date().toISOString();

      // Verify function hasn't been replaced
      if (typeof originalFunction !== 'function') {
        this.reportTampering(`Function ${functionName} was modified`);
        throw new Error(`Security: ${functionName} has been tampered with`);
      }

      return originalFunction(...args);
    };
  }

  /**
   * Monitor global scope for unauthorized modifications
   */
  monitorGlobalScope() {
    const handler = {
      set: (target, prop, value) => {
        // Critical properties that shouldn't be modified
        const criticalProps = ['fetch', 'XMLHttpRequest', 'eval', 'Function'];
        
        if (criticalProps.includes(prop)) {
          this.reportTampering(`Attempt to modify ${prop}`);
          return false; // Block modification
        }

        return Reflect.set(target, prop, value);
      }
    };

    // Note: Proxies for global scope have limitations
    // This provides additional monitoring
    return handler;
  }

  /**
   * Detect script injection attempts
   */
  preventScriptInjection() {
    // Override createElement for script tags
    const originalCreateElement = Document.prototype.createElement;
    
    Document.prototype.createElement = function(tagName, ...args) {
      if (tagName.toLowerCase() === 'script') {
        console.warn('⚠️ Attempted script injection detected');
        // Log the injection attempt
        AntiTamperingProtection.logInjectionAttempt();
      }
      return originalCreateElement.call(this, tagName, ...args);
    };

    // Monitor innerHTML modifications
    const originalSetterHTML = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML').set;
    
    Object.defineProperty(Element.prototype, 'innerHTML', {
      set: function(value) {
        if (value.includes('<script')) {
          console.warn('⚠️ Script injection via innerHTML detected');
          AntiTamperingProtection.logInjectionAttempt();
        }
        return originalSetterHTML.call(this, value);
      }
    });
  }

  /**
   * Log injection attempts
   */
  static logInjectionAttempt() {
    const attempt = {
      timestamp: new Date().toISOString(),
      stack: new Error().stack,
      userAgent: navigator.userAgent
    };
    console.error('SECURITY: Injection attempt logged', attempt);
  }

  /**
   * Verify function hasn't been wrapped or replaced
   */
  verifyFunctionIntegrity(func, expectedName) {
    if (typeof func !== 'function') {
      return false;
    }

    // Check function name
    if (func.name !== expectedName) {
      this.reportTampering(`Function name mismatch: expected ${expectedName}, got ${func.name}`);
      return false;
    }

    // Check function code hasn't been modified (basic check)
    const funcString = func.toString();
    if (funcString.includes('$webdriver') || funcString.includes('selenium')) {
      this.reportTampering('Automated testing framework detected');
      return false;
    }

    return true;
  }

  /**
   * Report tampering incident
   */
  reportTampering(message) {
    const report = {
      type: 'TAMPERING_DETECTED',
      message,
      timestamp: new Date().toISOString(),
      url: window.location.href,
      stack: new Error().stack
    };

    console.error('🚨 SECURITY ALERT:', report);
    
    // Could send to backend monitoring service
    // this.sendSecurityReport(report);
  }

  /**
   * Start continuous monitoring
   */
  startMonitoring() {
    if (this.monitoringActive) {
      console.warn('Monitoring already active');
      return;
    }

    this.monitoringActive = true;

    // Check periodically for suspicious activity
    setInterval(() => {
      // Check if critical objects exist and are unmodified
      if (typeof crypto === 'undefined') {
        this.reportTampering('crypto object removed');
      }

      if (typeof fetch === 'undefined') {
        this.reportTampering('fetch function removed');
      }
    }, 5000);

    console.log('✅ Anti-tampering monitoring started');
  }

  /**
   * Stop monitoring
   */
  stopMonitoring() {
    this.monitoringActive = false;
    console.log('Anti-tampering monitoring stopped');
  }

  /**
   * Get protection status
   */
  getStatus() {
    return {
      monitoring: this.monitoringActive,
      protectedFunctions: Array.from(this.protectedFunctions.keys()),
      functionStats: Array.from(this.protectedFunctions.entries()).map(([name, info]) => ({
        name,
        callCount: info.calls,
        lastCalled: info.lastCalled
      }))
    };
  }
}

const antiTampering = new AntiTamperingProtection();
