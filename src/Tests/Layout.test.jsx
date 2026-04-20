import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Layout from '../components/Layout';

describe('Layout — editor tabs', () => {
    it('renders both file tabs', () => {
        render(<Layout />);
        expect(screen.getByText('intro.js')).toBeInTheDocument();
        expect(screen.getByText('intro.test.js')).toBeInTheDocument();
    });

    it('switches to intro.test.js tab on click', async () => {
        render(<Layout />);
        const testTab = screen.getByText('intro.test.js');
        await userEvent.click(testTab);
        // The test file content should now be visible (read-only badge appears)
        expect(screen.getByText('READ-ONLY')).toBeInTheDocument();
    });

    it('intro.js tab is active by default (no READ-ONLY badge)', () => {
        render(<Layout />);
        expect(screen.queryByText('READ-ONLY')).not.toBeInTheDocument();
    });
});

describe('Layout — activity bar', () => {
    it('renders the activity bar icons', () => {
        render(<Layout />);
        // Explorer icon triggers panel toggle — clicking it should show/hide the panel
        const explorerIcon = screen.getAllByRole('listitem')[0];
        expect(explorerIcon).toBeInTheDocument();
    });

    it('toggles explorer panel on Ctrl+B', () => {
        render(<Layout />);
        // Panel is hidden by default
        expect(screen.queryByText('EXPLORER')).not.toBeInTheDocument();
        fireEvent.keyDown(window, { key: 'b', ctrlKey: true });
        expect(screen.getByText('EXPLORER')).toBeInTheDocument();
        // Toggle off
        fireEvent.keyDown(window, { key: 'b', ctrlKey: true });
        expect(screen.queryByText('EXPLORER')).not.toBeInTheDocument();
    });

    it('opens explorer panel on explorer icon click', async () => {
        render(<Layout />);
        expect(screen.queryByText('EXPLORER')).not.toBeInTheDocument();
        const explorerItem = screen.getAllByRole('listitem')[0];
        await userEvent.click(explorerItem);
        expect(screen.getByText('EXPLORER')).toBeInTheDocument();
    });
});

describe('Layout — terminal', () => {
    it('renders the terminal panel', () => {
        render(<Layout />);
        expect(screen.getByText('TERMINAL')).toBeInTheDocument();
    });

    it('renders the Run Tests button', () => {
        render(<Layout />);
        expect(screen.getByText('Run Tests')).toBeInTheDocument();
    });

    it('shows hint messages on load', () => {
        render(<Layout />);
        expect(screen.getByText(/Call any function/i)).toBeInTheDocument();
        expect(screen.getByText(/npm test/i)).toBeInTheDocument();
    });

    it('runs npm test and shows pass output', async () => {
        render(<Layout />);
        const btn = screen.getByText('Run Tests');
        await userEvent.click(btn);
        expect(await screen.findByText(/Test Files/i)).toBeInTheDocument();
        // use getAllByText since both "Test Files 1 passed" and "Tests 11 passed" match /passed/
        const passedEls = await screen.findAllByText(/passed/i);
        expect(passedEls.length).toBeGreaterThan(0);
    });

    it('evaluates a function expression typed in the input', async () => {
        render(<Layout />);
        const input = screen.getByPlaceholderText(/max\(2,1\)/i);
        await userEvent.type(input, 'max(2, 1)');
        fireEvent.submit(input.closest('form'));
        // scope to terminal output to avoid matching line numbers in the editor
        const terminal = await screen.findByTestId('terminal-output');
        expect(terminal).toHaveTextContent('2');
    });

    it('clears terminal output on "clear" command', async () => {
        render(<Layout />);
        const input = screen.getByPlaceholderText(/max\(2,1\)/i);
        await userEvent.type(input, 'clear');
        fireEvent.submit(input.closest('form'));
        expect(screen.queryByText(/Call any function/i)).not.toBeInTheDocument();
    });
});

describe('Layout — file tree', () => {
    it('shows file tree when explorer is open', async () => {
        render(<Layout />);
        fireEvent.keyDown(window, { key: 'b', ctrlKey: true });
        expect(screen.getByText('UNIT-TESTING')).toBeInTheDocument();
        expect(screen.getByText('package.json')).toBeInTheDocument();
        expect(screen.getByText('README.md')).toBeInTheDocument();
    });
});
