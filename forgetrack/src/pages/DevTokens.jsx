import { CheckCircle, AlertCircle } from 'lucide-react';

export default function DevTokens() {
  return (
    <div className="p-8 max-w-2xl mx-auto space-y-12">
      <div>
        <h1 className="text-display-lg mb-2">Design Tokens</h1>
        <p className="text-body-lg text-secondary">Verify the visual implementation of the Design System.</p>
      </div>

      <div className="card space-y-6">
        <div>
          <h3 className="text-h3 mb-2">Typography</h3>
          <div className="space-y-2">
            <p className="text-display-hero">Display Hero</p>
            <p className="text-display-md">Display MD</p>
            <p className="text-h1">Heading 1</p>
            <p className="text-body">Body Text</p>
            <p className="text-label text-tertiary">LABEL / MICRO</p>
            <p className="font-mono text-secondary">4SH24CS001</p>
          </div>
        </div>

        <hr className="border-t border-[rgba(255,255,255,0.06)]" />

        <div>
          <h3 className="text-h3 mb-4">Components</h3>
          <div className="flex gap-4 mb-4">
            <button className="btn-primary">Primary Button</button>
            <button className="btn-secondary">Secondary Button</button>
          </div>
          <div className="mb-4">
            <label className="text-label text-secondary block mb-2">EMAIL ADDRESS</label>
            <input type="email" className="input" placeholder="nischay@theboringpeople.in" />
          </div>
        </div>

        <hr className="border-t border-[rgba(255,255,255,0.06)]" />

        <div>
          <h3 className="text-h3 mb-4">Status Pills</h3>
          <div className="flex gap-4">
            <span className="pill pill-success">
              <CheckCircle size={14} /> + 1.09%
            </span>
            <span className="pill pill-danger">
              <AlertCircle size={14} /> - 2.45%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
