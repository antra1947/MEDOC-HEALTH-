const { AllocationEngine } = require('./AllocationEngine');

// Singleton pattern for shared engine instance
let engineInstance = null;

function getEngineInstance() {
  if (!engineInstance) {
    engineInstance = new AllocationEngine();
  }
  return engineInstance;
}

module.exports = { getEngineInstance };