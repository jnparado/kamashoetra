import QRCode from "qrcode";

export async function LockerQrCode({ payload }: { payload: string }) {
  const svg = await QRCode.toString(payload, {
    type: "svg",
    margin: 1,
    color: { dark: "#00ffff", light: "#00000000" },
    width: 180,
  });

  return (
    <div
      className="neon-border-cyan mx-auto mt-4 inline-block rounded-xl bg-black/50 p-3"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
