import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import Pagination from './Pagination';

describe('Pagination', () => {
  const defaults = { currentPage: 1, totalPages: 5, onPageChange: vi.fn(), totalItems: 50, pageSize: 10 };

  it('renders nothing when totalPages <= 1 and no page size changer', () => {
    const { container } = render(<Pagination {...defaults} totalPages={1} totalItems={5} />);
    expect(container.innerHTML).toBe('');
  });

  it('renders pagination with correct info text', () => {
    render(<Pagination {...defaults} />);
    expect(screen.getByText(/Showing 1–10 of 50/)).toBeInTheDocument();
  });

  it('disables Prev on first page', () => {
    render(<Pagination {...defaults} />);
    const prev = screen.getByText(/Prev/);
    expect(prev).toBeDisabled();
  });

  it('disables Next on last page', () => {
    render(<Pagination {...defaults} currentPage={5} />);
    const next = screen.getByText(/Next/);
    expect(next).toBeDisabled();
  });

  it('calls onPageChange when a page button is clicked', () => {
    const onPageChange = vi.fn();
    render(<Pagination {...defaults} onPageChange={onPageChange} />);
    fireEvent.click(screen.getByText('3'));
    expect(onPageChange).toHaveBeenCalledWith(3);
  });

  it('renders page size selector when onPageSizeChange is provided', () => {
    const onPageSizeChange = vi.fn();
    render(<Pagination {...defaults} onPageSizeChange={onPageSizeChange} />);
    expect(screen.getByText('Per page:')).toBeInTheDocument();
    expect(screen.getByDisplayValue('10')).toBeInTheDocument();
  });

  it('calls onPageSizeChange when page size is changed', () => {
    const onPageSizeChange = vi.fn();
    render(<Pagination {...defaults} onPageSizeChange={onPageSizeChange} />);
    fireEvent.change(screen.getByDisplayValue('10'), { target: { value: '20' } });
    expect(onPageSizeChange).toHaveBeenCalledWith(20);
  });
});
