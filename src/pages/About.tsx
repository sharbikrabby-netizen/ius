import { Layout } from "@/components/Layout";

export default function About() {
  return (
    <Layout>
      <div className="mx-auto max-w-3xl px-4 py-16">
        <h1 className="font-display text-3xl font-bold">About Nano Fixed</h1>
        <div className="mt-6 space-y-4 text-muted-foreground">
          <p>
            Nano Fixed is a free online toolkit offering 38+ tools for PDFs, images, AI writing, and text manipulation — all from your browser.
          </p>
          <p>
            Your files stay on your device. Nothing is uploaded to our servers. Fast, private, and free.
          </p>
          <h2 className="pt-4 font-display text-xl font-semibold text-foreground">Why Nano Fixed?</h2>
          <ul className="list-disc space-y-2 pl-5">
            <li>No signups or accounts required</li>
            <li>100% browser-based — your files never leave your device</li>
            <li>Clean, modern interface with zero ads</li>
            <li>Constantly growing collection of tools</li>
          </ul>
        </div>
      </div>
    </Layout>
  );
}
