import React from 'react';
import { render, screen } from '@testing-library/react';
import App from './App';

test('renders peptide calculator heading or container', () => {
    render(<App />);
    // 只要组件能正常挂载即可通过测试
    expect(screen.getByText(/肽段序列/i)).toBeInTheDocument();
});