/**
 * Patched version of react-native/jest/mockComponent.js.
 *
 * In React 19 (pre-19.2), React.forwardRef() returns the wrapped function
 * directly rather than an opaque object, meaning the component IS a function
 * but with prototype === undefined (arrow-function semantics). The upstream
 * check at line 42 reads `RealComponent.prototype.constructor` without first
 * guarding that `prototype` is non-null, which throws a TypeError.
 *
 * Fix: add `RealComponent.prototype != null &&` before the `.constructor`
 * access so the condition short-circuits safely for arrow-function components.
 *
 * Mapped by moduleNameMapper in jest.config.js.
 */
'use strict';

const React = require('react');
const { createElement } = React;

function mockComponent(moduleName, instanceMethods, isESModule) {
  const RealComponent = isESModule
    ? jest.requireActual(moduleName).default
    : jest.requireActual(moduleName);

  // FIX: guard against arrow-function components that have prototype === undefined
  const SuperClass =
    typeof RealComponent === 'function' &&
    RealComponent.prototype != null &&
    RealComponent.prototype.constructor instanceof React.Component
      ? RealComponent
      : React.Component;

  const name =
    (RealComponent.displayName != null
      ? RealComponent.displayName
      : RealComponent.name != null
        ? RealComponent.name
        : RealComponent.render == null
          ? 'Unknown'
          : RealComponent.render.displayName != null
            ? RealComponent.render.displayName
            : RealComponent.render.name);

  const nameWithoutPrefix = String(name).replace(/^(RCT|RK)/, '');

  const Component = class extends SuperClass {
    render() {
      const props = { ...(RealComponent.defaultProps != null ? RealComponent.defaultProps : {}) };

      if (this.props) {
        Object.keys(this.props).forEach(prop => {
          if (this.props[prop] !== undefined) {
            props[prop] = this.props[prop];
          }
        });
      }

      return createElement(nameWithoutPrefix, props, this.props != null ? this.props.children : undefined);
    }
  };

  Object.defineProperty(Component, 'name', {
    value: name,
    writable: false,
    enumerable: false,
    configurable: true,
  });

  Component.displayName = nameWithoutPrefix;

  Object.keys(RealComponent).forEach(classStatic => {
    Component[classStatic] = RealComponent[classStatic];
  });

  if (instanceMethods != null) {
    Object.assign(Component.prototype, instanceMethods);
  }

  return Component;
}

// Expose as both the module itself and as .default so the requireActual('.../mockComponent').default
// call in react-native/jest/mocks/*.js works correctly.
mockComponent.default = mockComponent;
module.exports = mockComponent;
