import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import App from './App';
import { STORAGE_KEYS } from './utils/storage';

beforeAll(() => {
  window.scrollTo = vi.fn();
  Element.prototype.scrollIntoView = vi.fn();
});

describe('Moko Store vertical-slice flows', () => {
  it('renders safely even if localStorage contains corrupted payloads', () => {
    window.localStorage.setItem(STORAGE_KEYS.bag, '{"corrupt":true}');
    window.localStorage.setItem(STORAGE_KEYS.orders, 'not-valid-json');
    window.localStorage.setItem(STORAGE_KEYS.wishlist, '42');

    render(<App />);
    expect(
      screen.getByRole('heading', {
        name: /Rooted in Manipur, curated for modern living/i,
      })
    ).toBeInTheDocument();
  });

  it('shows Size Guide on sized garments but not on handloom stoles', async () => {
    window.location.hash = '#/product/ivory-raw-silk-overshirt';
    const { unmount } = render(<App />);
    expect(screen.getByRole('button', { name: /Size Guide/i })).toBeInTheDocument();
    unmount();

    window.location.hash = '#/product/charcoal-zari-handloom-stole';
    render(<App />);
    expect(screen.queryByRole('button', { name: /Size Guide/i })).not.toBeInTheDocument();
  });

  it('completes bag -> promo -> Thongju pickup COD demo checkout -> 2-step order cancel', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Add first featured product to bag
    const addButtons = screen.getAllByRole('button', { name: /Add to Bag/i });
    await user.click(addButtons[0]);

    // Open bag drawer from header
    await user.click(screen.getByRole('button', { name: /Shopping bag, 1 item/i }));
    expect(screen.getByRole('dialog', { name: /Shopping bag/i })).toBeInTheDocument();

    // Apply promo code MOKO10
    await user.type(screen.getByLabelText('Promo code'), 'moko10');
    await user.click(screen.getByRole('button', { name: /^Apply$/i }));
    expect(screen.getByText(/MOKO10 applied \(10% off\)/i)).toBeInTheDocument();

    // Proceed to Checkout
    await user.click(screen.getByRole('button', { name: /Proceed to Checkout/i }));
    expect(screen.getByText(/Demo Storefront Checkout:/i)).toBeInTheDocument();

    // Switch to Local Store Pickup and Cash on Delivery
    await user.click(screen.getByRole('button', { name: /Local Store Pickup/i }));
    await user.click(screen.getByRole('button', { name: /Cash on Delivery/i }));

    // Fill contact info via associated labels
    await user.type(screen.getByLabelText(/Full Name/i), 'Thoiba Ningthoujam');
    await user.type(screen.getByLabelText(/Mobile Number/i), '9862012345');
    await user.type(screen.getByLabelText(/Email for Receipt/i), 'thoiba@example.com');

    // Place demo order
    await user.click(screen.getByRole('button', { name: /Confirm Demo Order/i }));
    expect(screen.getByText(/Order Confirmed/i)).toBeInTheDocument();

    // Navigate to Order History & verify 2-step cancel confirmation
    await user.click(screen.getByRole('button', { name: /View Order History/i }));
    await user.click(screen.getByRole('button', { name: /Cancel Order/i }));
    expect(screen.getByText(/Cancel this order\?/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Confirm Cancel/i }));
    expect(screen.getByText(/Cancelled by Customer/i)).toBeInTheDocument();
  });

  it('surfaces accessible checkout validation errors on empty submission', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getAllByRole('button', { name: /Add to Bag/i })[0]);
    await user.click(screen.getByRole('button', { name: /Shopping bag, 1 item/i }));
    await user.click(screen.getByRole('button', { name: /Proceed to Checkout/i }));

    await user.click(screen.getByRole('button', { name: /Place Demo Order/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/highlighted fields/i);
    expect(screen.getByLabelText(/Full Name/i)).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByLabelText(/Mobile Number/i)).toHaveAttribute('aria-invalid', 'true');
  });

  it('persists showroom inquiries locally and exposes clickable contact links', async () => {
    const user = userEvent.setup();
    window.location.hash = '#/showroom';
    render(<App />);

    expect(
      screen.getAllByRole('link', { name: /\+91 385 244 7903/i })[0]
    ).toHaveAttribute('href', 'tel:+913852447903');

    await user.type(screen.getByLabelText(/Your Name/i), 'Sanatomba');
    await user.type(screen.getByLabelText(/Phone or Email/i), '9862011122');
    await user.type(
      screen.getByLabelText(/Message/i),
      'Need 18 solid brass levers for Imphal residence'
    );
    await user.click(screen.getByRole('button', { name: /Send Message/i }));

    expect(screen.getByText(/Message received/i)).toBeInTheDocument();
    const saved = JSON.parse(
      window.localStorage.getItem(STORAGE_KEYS.inquiries) ?? '[]'
    );
    expect(saved).toHaveLength(1);
    expect(saved[0].name).toBe('Sanatomba');
  });
});
