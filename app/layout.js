/* =====================================================================
   ROOT LAYOUT — Urooj Interiors (Toli Chowki, Hyderabad, Telangana)
   3D Wallpapers · Glass Films · LED Signage · Interior & Vehicle Branding
   ===================================================================== */

export const metadata = {
  title: "Urooj Interiors | AI Review Generator",
  description:
    "Share your experience with Urooj Interiors at MCH Colony, Nizam Colony, Toli Chowki, Hyderabad, Telangana 500008 — customized 3D wallpapers, frosted & sun control glass films, LED boards & acrylic signage, Epson eco-solvent digital printing, window blinds, wooden/vinyl flooring, carpet tiles, artificial grass, green walls and commercial/vehicle branding.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          padding: 0,
          backgroundColor: "#f8f1ea",
        }}
      >
        {children}
      </body>
    </html>
  );
}
