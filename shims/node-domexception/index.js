if (typeof globalThis !== 'undefined' && !globalThis.DOMException) {
  // In case of extremely old environments, fall back gracefully
  globalThis.DOMException = class DOMException extends Error {
    constructor(message, name) {
      super(message);
      this.name = name || 'DOMException';
    }
  };
}

module.exports = globalThis.DOMException || global.DOMException;
