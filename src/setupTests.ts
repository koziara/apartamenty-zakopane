// jest-dom adds custom jest matchers for asserting on DOM nodes.
// allows you to do things like:
// expect(element).toHaveTextContent(/react/i)
// learn more: https://github.com/testing-library/jest-dom
import '@testing-library/jest-dom';

// the app only loads the visitor's language, tests read every one of them
import { loadAllLanguages } from './i18n/languages';

beforeAll(() => loadAllLanguages());
