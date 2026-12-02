import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import App from './App';

jest.mock('./works/index', () => () => <div>업무 홈</div>);
jest.mock('./works/expense/ExpenseSummary', () => () => <div>경비청구집계</div>);
jest.mock('./NotFound', () => () => <div>페이지 없음</div>);
jest.mock('./works/Notice', () => () => null);
jest.mock('./works/dispatch/Car', () => () => null);
jest.mock('./works/dispatch/Monitor', () => () => null);
jest.mock('./works/expense/Expense', () => () => null);
jest.mock('./works/expense/ExpenseManagement', () => () => null);
jest.mock('./works/expense/SpecialItems', () => () => null);
jest.mock('./works/admin/AdminPage', () => () => null);
jest.mock('./works/asset/index', () => () => null);
jest.mock('./works/customer/CustomerContact', () => () => null);
jest.mock('./games/wordle/Wordle', () => () => null);
jest.mock('./games/tetris/Tetris', () => () => null);
jest.mock('./games/runner/Runner', () => () => null);
jest.mock('./feed/index', () => () => null);
jest.mock('./works/Calendar', () => () => null);
jest.mock('./works/iform', () => () => null);
jest.mock('./works/iform/user/UserForm', () => () => null);
jest.mock('./works/iform/user/UserDocumentView', () => () => null);
jest.mock('./works/iform/manager/ManagerDocumentView', () => () => null);

test.each([
  ['/', '업무 홈'],
  ['/works/expense-summary', '경비청구집계'],
  ['/works/expense-summary/example', '경비청구집계'],
  ['/unknown', '페이지 없음'],
])('renders %s route', (path, expected) => {
  window.history.pushState({}, '', path);
  render(<App />);
  expect(screen.getByText(expected)).toBeInTheDocument();
});
