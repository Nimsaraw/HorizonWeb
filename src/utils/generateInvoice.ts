import { CartItem } from "@/types";
import { formatPrice } from "@/data/mockData";

export const generateInvoicePDF = (
  items: CartItem[],
  orderId: string,
  subtotal: number,
  deliveryFee: number,
  grandTotal: number
) => {
  const date = new Date().toLocaleDateString("en-LK", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const time = new Date().toLocaleTimeString("en-LK", {
    hour: "2-digit",
    minute: "2-digit",
  });

  const itemRows = items
    .map(
      (item) => `
      <tr>
        <td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;font-size:13px;">${item.product.title}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;text-align:center;font-size:13px;">${item.qty}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;text-align:right;font-size:13px;">${formatPrice(item.product.price)}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;text-align:right;font-size:13px;font-weight:600;">${formatPrice(item.product.price * item.qty)}</td>
      </tr>`
    )
    .join("");

  const html = `
    <html>
    <head><title>Invoice - ${orderId}</title></head>
    <body style="margin:0;padding:0;font-family:'Segoe UI',Arial,sans-serif;background:#f3f4f6;">
      <div style="max-width:700px;margin:30px auto;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
        
        <!-- Header -->
        <div style="background:linear-gradient(135deg,#1a1a2e 0%,#16213e 100%);padding:32px 40px;display:flex;align-items:center;justify-content:space-between;">
          <div>
            <h1 style="margin:0;color:#fff;font-size:28px;font-weight:700;letter-spacing:-0.5px;">
              Hori<span style="color:#d4af37;">zon</span>
            </h1>
            <p style="margin:4px 0 0;color:rgba(255,255,255,0.6);font-size:12px;">Premium E-Commerce</p>
          </div>
          <div style="text-align:right;">
            <p style="margin:0;color:#d4af37;font-size:20px;font-weight:700;letter-spacing:1px;">INVOICE</p>
            <p style="margin:4px 0 0;color:rgba(255,255,255,0.6);font-size:11px;">${orderId}</p>
          </div>
        </div>

        <!-- Info Row -->
        <div style="padding:24px 40px;display:flex;justify-content:space-between;border-bottom:1px solid #e5e7eb;">
          <div>
            <p style="margin:0;font-size:11px;color:#9ca3af;text-transform:uppercase;letter-spacing:1px;">Bill To</p>
            <p style="margin:6px 0 0;font-size:14px;font-weight:600;color:#1f2937;">Customer</p>
            <p style="margin:2px 0 0;font-size:12px;color:#6b7280;">Colombo, Sri Lanka</p>
          </div>
          <div style="text-align:right;">
            <p style="margin:0;font-size:11px;color:#9ca3af;text-transform:uppercase;letter-spacing:1px;">Date</p>
            <p style="margin:6px 0 0;font-size:14px;font-weight:600;color:#1f2937;">${date}</p>
            <p style="margin:2px 0 0;font-size:12px;color:#6b7280;">${time}</p>
          </div>
        </div>

        <!-- Items Table -->
        <div style="padding:24px 40px;">
          <table style="width:100%;border-collapse:collapse;">
            <thead>
              <tr style="background:#f9fafb;">
                <th style="padding:10px 12px;text-align:left;font-size:11px;color:#9ca3af;text-transform:uppercase;letter-spacing:1px;border-bottom:2px solid #e5e7eb;">Item</th>
                <th style="padding:10px 12px;text-align:center;font-size:11px;color:#9ca3af;text-transform:uppercase;letter-spacing:1px;border-bottom:2px solid #e5e7eb;">Qty</th>
                <th style="padding:10px 12px;text-align:right;font-size:11px;color:#9ca3af;text-transform:uppercase;letter-spacing:1px;border-bottom:2px solid #e5e7eb;">Price</th>
                <th style="padding:10px 12px;text-align:right;font-size:11px;color:#9ca3af;text-transform:uppercase;letter-spacing:1px;border-bottom:2px solid #e5e7eb;">Total</th>
              </tr>
            </thead>
            <tbody>
              ${itemRows}
            </tbody>
          </table>
        </div>

        <!-- Summary -->
        <div style="padding:0 40px 32px;display:flex;justify-content:flex-end;">
          <div style="width:240px;">
            <div style="display:flex;justify-content:space-between;padding:8px 0;font-size:13px;color:#6b7280;">
              <span>Subtotal</span>
              <span>${formatPrice(subtotal)}</span>
            </div>
            <div style="display:flex;justify-content:space-between;padding:8px 0;font-size:13px;color:#6b7280;border-bottom:1px solid #e5e7eb;">
              <span>Delivery</span>
              <span>${deliveryFee === 0 ? "Free" : formatPrice(deliveryFee)}</span>
            </div>
            <div style="display:flex;justify-content:space-between;padding:12px 0;font-size:18px;font-weight:700;color:#1f2937;">
              <span>Total</span>
              <span style="color:#d4af37;">${formatPrice(grandTotal)}</span>
            </div>
          </div>
        </div>

        <!-- Footer -->
        <div style="background:#f9fafb;padding:20px 40px;text-align:center;border-top:1px solid #e5e7eb;">
          <p style="margin:0;font-size:11px;color:#9ca3af;">Thank you for shopping with <strong style="color:#1f2937;">Horizon</strong> • support@horizon.com • +94 11 234 5678</p>
          <p style="margin:6px 0 0;font-size:10px;color:#d1d5db;">This is a computer-generated invoice. No signature required.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  const invoiceWindow = window.open("", "_blank");
  if (invoiceWindow) {
    const fullHtml = `
      <html>
      <head>
        <title>Invoice - ${orderId}</title>
        <style>
          @media print {
            .no-print { display: none !important; }
          }
        </style>
      </head>
      <body style="margin:0;padding:0;font-family:'Segoe UI',Arial,sans-serif;background:#f3f4f6;">
        <!-- Action Bar -->
        <div class="no-print" style="position:sticky;top:0;z-index:10;background:#1a1a2e;padding:12px 40px;display:flex;align-items:center;justify-content:space-between;box-shadow:0 2px 12px rgba(0,0,0,0.15);">
          <span style="color:#fff;font-size:14px;font-weight:600;">Invoice <span style="color:#d4af37;">${orderId}</span></span>
          <div style="display:flex;gap:10px;">
            <button onclick="window.print()" style="padding:8px 20px;background:#d4af37;color:#1a1a2e;border:none;border-radius:8px;font-weight:600;font-size:13px;cursor:pointer;display:flex;align-items:center;gap:6px;">
              🖨️ Print
            </button>
            <button id="downloadBtn" style="padding:8px 20px;background:#fff;color:#1a1a2e;border:none;border-radius:8px;font-weight:600;font-size:13px;cursor:pointer;display:flex;align-items:center;gap:6px;">
              ⬇️ Download PDF
            </button>
          </div>
        </div>
        ${html.replace(/<html>.*?<body[^>]*>/s, "").replace(/<\/body>.*<\/html>/s, "")}
        <script>
          document.getElementById('downloadBtn').addEventListener('click', function() {
            window.print();
          });
        </script>
      </body>
      </html>
    `;
    invoiceWindow.document.write(fullHtml);
    invoiceWindow.document.close();
  }
};
