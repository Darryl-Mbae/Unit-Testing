import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import Navbar from '../components/Navbar';

describe('Navbar', () => {
    it('renders the VS Code icon image', () => {
        render(<Navbar />);
        const img = screen.getByAltText('vs code icon');
        expect(img).toBeInTheDocument();
        expect(img).toHaveAttribute('src', '/images/vs-code.png');
    });

    it('renders all nav links', () => {
        render(<Navbar />);
        const links = ['File', 'Selection', 'Edit', 'View', 'Run', 'Terminal', 'Help'];
        links.forEach((link) => {
            expect(screen.getByText(link)).toBeInTheDocument();
        });
    });

    it('renders the Run Code button', () => {
        render(<Navbar />);
        expect(screen.getByText('Run Code')).toBeInTheDocument();
    });
});
