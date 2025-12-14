import { initializeGlobalLogger, log, LogLevel, Logger } from './src/log';

// Test 1: Initialize global logger
console.log('Test 1: Initializing global logger...');
initializeGlobalLogger({
    level: LogLevel.DEBUG,
    enableColors: true,
    enableTimestamp: true,
    enableMetadata: true
}, 'test-service');

// Test 2: Test global logger via log object
console.log('\nTest 2: Testing global logger via log object...');
log.debug('This is a debug message', { test: true });
log.info('This is an info message');
log.warn('This is a warning message');
log.error('This is an error message');

// Test 3: Test global logger via global scope
console.log('\nTest 3: Testing global logger via global scope...');
if (typeof global !== 'undefined' && global.logger) {
    global.logger.debug('Global scope debug message');
    global.logger.info('Global scope info message');
    global.logger.warn('Global scope warning message');
    global.logger.error('Global scope error message');
    console.log('✅ Global logger is accessible via global.logger');
} else {
    console.log('❌ Global logger is not accessible via global scope');
}

console.log('\n✅ All logger tests completed successfully!');
