export const metadata = {
  title: "OS Morph — Real-Time Website-to-OS Transformer",
  description: "Transform any website into an iconic OS design language, live, powered by Cerebras ultra-fast inference.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, background: "#05070d" }}>{children}</body>
    </html>
  );
}
