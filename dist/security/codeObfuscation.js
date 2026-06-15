/**
 * Code Obfuscation Utilities
 * Makes code harder to understand and modify
 */

class CodeObfuscation {
  /**
   * Obfuscate string values
   */
  static obfuscateString(str) {
    const chars = [];
    for (let i = 0; i < str.length; i++) {
      chars.push(str.charCodeAt(i));
    }
    return `String.fromCharCode(${chars.join(',')})`;
  }

  /**
   * Create obfuscated function wrapper
   */
  static wrapFunction(func, functionName = 'anonymous') {
    const funcString = func.toString();
    const encoded = btoa(funcString); // Base64 encode

    return function(...args) {
      // Decode and execute
      const decoded = atob(encoded);
      return eval(`(${decoded})`)(...args);
    };
  }

  /**
   * Minify JavaScript (basic)
   */
  static minify(code) {
    return code
      .replace(/\/\*[\s\S]*?\*\//g, '') // Remove block comments
      .replace(/\/\/.*/g, '') // Remove line comments
      .replace(/\s+/g, ' ') // Remove extra whitespace
      .replace(/\s*([{}();,:])\s*/g, '$1') // Remove whitespace around delimiters
      .trim();
  }

  /**
   * Apply control flow obfuscation
   */
  static applyControlFlowObfuscation(code) {
    // This is a simplified example
    // In production, use libraries like javascript-obfuscator
    
    // Replace if statements with ternary operators
    code = code.replace(
      /if\s*\((.*?)\)\s*{\s*(.*?)\s*}\s*else\s*{\s*(.*?)\s*}/gs,
      '($1) ? ($2) : ($3)'
    );

    return code;
  }

  /**
   * Add dead code (makes analysis harder)
   */
  static injectDeadCode(code) {
    const deadCodeSnippets = [
      'var _0x' + Math.random().toString(36).substr(2, 9) + ' = "' + Math.random().toString(36).substr(2, 20) + '";',
      'function _dead' + Math.random().toString(36).substr(2, 9) + '() { var x = Math.random(); return x * x; }',
      'if (Math.random() > 1) { console.log("Never reaches here"); }'
    ];

    const randomDeadCode = deadCodeSnippets[Math.floor(Math.random() * deadCodeSnippets.length)];
    return code + '\n' + randomDeadCode;
  }

  /**
   * Encode strings in array to prevent easy searching
   */
  static encodeStrings(code) {
    const stringRegex = /"[^"]*"|'[^']*'/g;
    const strings = code.match(stringRegex) || [];
    
    let encoded = code;
    strings.forEach((str, index) => {
      const varName = `_str${index}`;
      const unquoted = str.slice(1, -1);
      encoded = encoded.replace(str, `atob('${btoa(unquoted)}')`);
    });

    return encoded;
  }

  /**
   * Validate code integrity after obfuscation
   */
  static validateObfuscation(original, obfuscated) {
    // Both should work and produce same results
    // This is a simplified check
    
    if (original.length === 0 || obfuscated.length === 0) {
      return false;
    }

    // Obfuscated code should be harder to read
    // (more characters or different structure)
    return obfuscated.length >= original.length * 0.8;
  }

  /**
   * Create a sealed function that can't be modified
   */
  static createSealedFunction(func) {
    Object.defineProperty(func, 'toString', {
      value: function() {
        return '[Native Code]';
      },
      writable: false,
      configurable: false
    });

    return Object.freeze(func);
  }

  /**
   * Generate obfuscation report
   */
  static generateReport(originalCode, obfuscatedCode) {
    return {
      originalSize: originalCode.length,
      obfuscatedSize: obfuscatedCode.length,
      sizeIncrease: ((obfuscatedCode.length - originalCode.length) / originalCode.length * 100).toFixed(2) + '%',
      complexity: 'medium',
      techniques: [
        'String encoding',
        'Function wrapping',
        'Dead code injection',
        'Control flow obfuscation'
      ],
      timestamp: new Date().toISOString()
    };
  }
}

// Export for use
if (typeof module !== 'undefined' && module.exports) {
  module.exports = CodeObfuscation;
}
