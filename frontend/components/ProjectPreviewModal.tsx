import { useEffect, useState } from 'react';
import {
  Check,
  Database,
  ExternalLink,
  Github,
  Layers,
  Monitor,
  Play,
  ShieldCheck,
  Smartphone,
  Terminal,
  X,
} from 'lucide-react';
import type { ProjectEndpoint, ProjectItem } from '../types/portfolio';

function InteractiveAppSimulator({
  project,
  viewport,
}: {
  project: ProjectItem;
  viewport: 'desktop' | 'mobile';
}) {
  const [rbacMatrix, setRbacMatrix] = useState<Record<string, Record<string, boolean>>>({
    'Super Admin': { create: true, edit: true, delete: true, audit: true },
    Manager: { create: true, edit: true, delete: false, audit: true },
    Editor: { create: true, edit: true, delete: false, audit: false },
    Viewer: { create: false, edit: false, delete: false, audit: false },
  });
  const [cartCount, setCartCount] = useState(2);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [selectedEngine, setSelectedEngine] = useState<'PostgreSQL' | 'MySQL'>('PostgreSQL');
  const [selectedTower, setSelectedTower] = useState<'Tower A' | 'Tower B'>('Tower A');
  const [noticeSent, setNoticeSent] = useState(false);

  const togglePerm = (role: string, perm: string) => {
    setRbacMatrix((prev) => ({
      ...prev,
      [role]: { ...prev[role], [perm]: !prev[role][perm] },
    }));
  };

  return (
    <div
      className={`mx-auto bg-[#0b0b0e] border border-[#26262e] transition-all duration-200 overflow-hidden ${
        viewport === 'mobile' ? 'max-w-[380px]' : 'w-full'
      }`}
    >
      <div className="flex items-center justify-between px-4 py-2.5 bg-[#121216] border-b border-[#222229]">
        <div className="flex items-center gap-2 text-xs text-zinc-400 font-mono-code truncate">
          <span className="text-[#C81D25]">HTTPS</span>
          <span className="truncate">{project.liveUrl.replace(/^https?:\/\//, '')}</span>
        </div>
        <span className="text-xs text-zinc-500 font-mono-code shrink-0">
          {viewport === 'desktop' ? '1280 × 720' : '390 × 844'}
        </span>
      </div>

      <div className="p-5 sm:p-6">
        {project.previewType === 'rbac' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-sm font-semibold text-white">Live Role &amp; Permission Matrix</h4>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Click any cell to toggle live RBAC policy enforcement
                </p>
              </div>
              <span className="text-xs font-mono-code text-[#C81D25]">JWT + RBAC Guard</span>
            </div>
            <div className="overflow-x-auto border border-[#222229]">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#131318] text-zinc-400 border-b border-[#222229]">
                  <tr>
                    <th className="py-2.5 px-3 font-medium">Role</th>
                    <th className="py-2.5 px-3 font-medium">Create</th>
                    <th className="py-2.5 px-3 font-medium">Edit</th>
                    <th className="py-2.5 px-3 font-medium">Delete</th>
                    <th className="py-2.5 px-3 font-medium">Audit Logs</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1d1d24]">
                  {Object.entries(rbacMatrix).map(([roleName, perms]) => (
                    <tr key={roleName} className="hover:bg-[#141419]">
                      <td className="py-2.5 px-3 font-medium text-zinc-200 whitespace-nowrap">{roleName}</td>
                      {(['create', 'edit', 'delete', 'audit'] as const).map((key) => (
                        <td key={key} className="py-2.5 px-3">
                          <button
                            type="button"
                            onClick={() => togglePerm(roleName, key)}
                            className={`px-2.5 py-1 text-xs font-mono-code transition-colors cursor-pointer ${
                              perms[key]
                                ? 'bg-[#C81D25] text-white'
                                : 'bg-[#1a1a22] text-zinc-500 hover:text-zinc-300'
                            }`}
                          >
                            {perms[key] ? 'ALLOW' : 'DENY'}
                          </button>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {project.previewType === 'commerce' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2 border-b border-[#222229] pb-3">
              <div>
                <h4 className="text-sm font-semibold text-white">PulseCommerce Storefront Engine</h4>
                <p className="text-xs text-zinc-400">MongoDB Atomic Stock · Express Checkout API</p>
              </div>
              <div className="text-xs font-mono-code text-zinc-200">
                Cart: <span className="text-[#C81D25] font-semibold">{cartCount} items</span>
              </div>
            </div>
            <div className={`grid gap-3 ${viewport === 'mobile' ? 'grid-cols-1' : 'grid-cols-3'}`}>
              {[
                { name: 'Chronograph Black', price: '$420', stock: 12 },
                { name: 'Obsidian Keycap Kit', price: '$145', stock: 28 },
                { name: 'Carbon Desk Mat', price: '$65', stock: 41 },
              ].map((item) => (
                <div key={item.name} className="p-3.5 bg-[#121216] border border-[#222229] space-y-2">
                  <div className="text-sm font-medium text-white">{item.name}</div>
                  <div className="flex items-center justify-between text-xs text-zinc-400 font-mono-code">
                    <span>{item.price}</span>
                    <span>{item.stock} in stock</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setCartCount((c) => c + 1);
                      setOrderPlaced(false);
                    }}
                    className="w-full py-1.5 text-xs font-medium bg-[#1d1d24] hover:bg-[#C81D25] text-white transition-colors cursor-pointer"
                  >
                    Add to Bag
                  </button>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-zinc-400">
                {orderPlaced
                  ? 'Order #PC-8421 confirmed via POST /api/v1/cart/checkout (201 Created)'
                  : 'Ready to simulate transactional order creation'}
              </span>
              <button
                type="button"
                onClick={() => setOrderPlaced(true)}
                className="px-4 py-2 text-xs font-medium bg-[#C81D25] hover:bg-[#a9161d] text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                Place Order
              </button>
            </div>
          </div>
        )}

        {project.previewType === 'ops' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm font-semibold text-white">SQL Query &amp; Pool Telemetry</h4>
              <div className="flex items-center gap-1 bg-[#14141a] p-1 border border-[#222229]">
                {(['PostgreSQL', 'MySQL'] as const).map((engine) => (
                  <button
                    key={engine}
                    type="button"
                    onClick={() => setSelectedEngine(engine)}
                    className={`px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                      selectedEngine === engine ? 'bg-[#C81D25] text-white' : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    {engine}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-2 font-mono-code text-xs">
              {(selectedEngine === 'PostgreSQL'
                ? [
                    { q: 'SELECT id, role FROM users WHERE org_id = $1 LIMIT 50', ms: '11.4 ms', idx: 'Index Scan' },
                    { q: 'UPDATE audit_events SET archived = true WHERE age > 90d', ms: '24.8 ms', idx: 'B-Tree' },
                  ]
                : [
                    { q: 'SELECT sku, stock FROM inventory WHERE warehouse = ? FOR UPDATE', ms: '14.2 ms', idx: 'Primary Key' },
                    { q: 'SELECT DATE(created_at), SUM(total) FROM orders GROUP BY 1', ms: '32.1 ms', idx: 'Composite' },
                  ]
              ).map((row) => (
                <div key={row.q} className="p-3 bg-[#121216] border border-[#222229] flex flex-wrap items-center justify-between gap-2">
                  <span className="text-zinc-200 break-all">{row.q}</span>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-zinc-400">{row.idx}</span>
                    <span className="text-[#C81D25] font-semibold">{row.ms}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {project.previewType === 'estate' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm font-semibold text-white">EstateFlow Society Console</h4>
              <div className="flex items-center gap-1 bg-[#14141a] p-1 border border-[#222229]">
                {(['Tower A', 'Tower B'] as const).map((tower) => (
                  <button
                    key={tower}
                    type="button"
                    onClick={() => setSelectedTower(tower)}
                    className={`px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                      selectedTower === tower ? 'bg-[#C81D25] text-white' : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    {tower}
                  </button>
                ))}
              </div>
            </div>
            <div className={`grid gap-3 ${viewport === 'mobile' ? 'grid-cols-1' : 'grid-cols-2'}`}>
              {(selectedTower === 'Tower A'
                ? [
                    { unit: 'Apt A-401', resident: 'V. Deshmukh', status: 'Occupied · Paid' },
                    { unit: 'Apt A-402', resident: 'K. Sharma', status: 'Occupied · Due' },
                  ]
                : [
                    { unit: 'Apt B-204', resident: 'M. Nair', status: 'Occupied · Paid' },
                    { unit: 'Apt B-205', resident: 'Vacant Unit', status: 'Ready to Lease' },
                  ]
              ).map((u) => (
                <div key={u.unit} className="p-3.5 bg-[#121216] border border-[#222229] space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-white text-sm">{u.unit}</span>
                    <span className="text-xs text-zinc-400 font-mono-code">{u.status}</span>
                  </div>
                  <div className="text-xs text-zinc-400">{u.resident}</div>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between pt-1">
              <span className="text-xs text-zinc-400">
                {noticeSent ? 'Broadcast published to all resident accounts.' : 'Send society-wide maintenance update'}
              </span>
              <button
                type="button"
                onClick={() => setNoticeSent(true)}
                className="px-3.5 py-1.5 text-xs font-medium bg-[#C81D25] hover:bg-[#a9161d] text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                {noticeSent ? 'Published' : 'Publish Notice'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function ProjectPreviewModal({
  project,
  onClose,
}: {
  project: ProjectItem | null;
  onClose: () => void;
}) {
  const [activeTab, setActiveTab] = useState<'showcase' | 'interactive' | 'api'>('showcase');
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [testedEndpoint, setTestedEndpoint] = useState<ProjectEndpoint | null>(null);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setActiveTab('showcase');
    setTestedEndpoint(null);
    setImgError(false);
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/85"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl max-h-[90vh] bg-[#0c0c0f] border border-[#27272f] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-[#222229] bg-[#101014]">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-zinc-400">
              <span className="font-mono-code text-[#C81D25] font-semibold">{project.indexLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{project.category}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-code">{project.year}</span>
            </div>
            <h2 id="project-modal-title" className="font-display text-2xl sm:text-3xl tracking-tight text-white truncate mt-0.5">
              {project.title}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-zinc-200 hover:text-white bg-[#1a1a21] hover:bg-[#24242d] transition-colors whitespace-nowrap"
            >
              <Github className="w-3.5 h-3.5" />
              Source
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close project preview"
              className="p-2 text-zinc-400 hover:text-white bg-[#1a1a21] hover:bg-[#C81D25] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-3 border-b border-[#1d1d24] bg-[#0e0e12]">
          <div className="flex items-center gap-1 bg-[#141419] p-1 border border-[#222229]">
            {(
              [
                ['showcase', 'Visual Showcase', Layers],
                ['interactive', 'Interactive Preview', Play],
                ['api', 'REST API & Stack', Terminal],
              ] as const
            ).map(([tabId, label, Icon]) => (
              <button
                key={tabId}
                type="button"
                onClick={() => setActiveTab(tabId)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === tabId ? 'bg-[#C81D25] text-white' : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </button>
            ))}
          </div>

          {activeTab === 'interactive' && (
            <div className="flex items-center gap-1 bg-[#141419] p-1 border border-[#222229]">
              <button
                type="button"
                onClick={() => setViewport('desktop')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  viewport === 'desktop' ? 'bg-zinc-200 text-black' : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
                Desktop
              </button>
              <button
                type="button"
                onClick={() => setViewport('mobile')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  viewport === 'mobile' ? 'bg-zinc-200 text-black' : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                Mobile
              </button>
            </div>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {activeTab === 'showcase' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 bg-[#09090b] border border-[#222229] overflow-hidden">
                {imgError ? (
                  <div className="aspect-[4/3] w-full flex flex-col items-center justify-center bg-[#121216] p-8 text-center">
                    <Database className="w-8 h-8 text-[#C81D25] mb-3" />
                    <span className="font-display text-2xl text-white">{project.title}</span>
                    <span className="text-xs text-zinc-400 mt-1">{project.subtitle}</span>
                  </div>
                ) : (
                  <img
                    src={project.imageUrl}
                    alt={`${project.title} preview`}
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="w-full aspect-[4/3] object-cover"
                  />
                )}
              </div>

              <div className="lg:col-span-5 space-y-5">
                <div>
                  <p className="text-xs font-medium text-[#C81D25] mb-1.5">{project.subtitle}</p>
                  <p className="text-sm text-zinc-300 leading-relaxed">{project.description}</p>
                </div>

                <div className="grid grid-cols-3 gap-3 pt-2 border-t border-[#222229]">
                  {project.metrics.map((m) => (
                    <div key={m.label}>
                      <div className="font-mono-code text-lg font-semibold text-white">{m.value}</div>
                      <div className="text-xs text-zinc-500 mt-0.5">{m.label}</div>
                    </div>
                  ))}
                </div>

                <div className="space-y-2 pt-2 border-t border-[#222229]">
                  <h3 className="text-xs font-semibold text-zinc-200 tracking-wide">Engineering Highlights</h3>
                  <ul className="space-y-2">
                    {project.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2 text-xs text-zinc-300 leading-relaxed">
                        <Check className="w-3.5 h-3.5 text-[#C81D25] mt-0.5 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-2 border-t border-[#222229]">
                  <div className="text-xs text-zinc-500 mb-1">Technology Stack</div>
                  <div className="text-xs text-zinc-200 font-mono-code leading-relaxed">
                    {project.techStack.join(' · ')}
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setActiveTab('interactive')}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[#C81D25] hover:bg-[#a9161d] text-white transition-colors cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" />
                    Launch Live Interactive Preview
                  </button>
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium text-zinc-200 hover:text-white border border-[#2b2b34] hover:border-[#C81D25] transition-colors whitespace-nowrap"
                  >
                    Demo URL
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'interactive' && <InteractiveAppSimulator project={project} viewport={viewport} />}

          {activeTab === 'api' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-white">Postman-Verified REST Endpoints</h3>
                  <span className="text-xs text-zinc-400">Click any route to test response</span>
                </div>
                <div className="space-y-2">
                  {project.endpoints.map((ep) => (
                    <button
                      key={`${ep.method}-${ep.path}`}
                      type="button"
                      onClick={() => setTestedEndpoint(ep)}
                      className={`w-full text-left p-3.5 border transition-colors cursor-pointer ${
                        testedEndpoint?.path === ep.path
                          ? 'bg-[#171113] border-[#C81D25]'
                          : 'bg-[#111115] border-[#222229] hover:border-zinc-600'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 font-mono-code text-xs min-w-0">
                          <span className="text-[#C81D25] font-semibold shrink-0">{ep.method}</span>
                          <span className="text-zinc-100 truncate">{ep.path}</span>
                        </div>
                        <span className="text-xs font-mono-code text-zinc-400 shrink-0">
                          {ep.status} · {ep.latencyMs}ms
                        </span>
                      </div>
                      <p className="text-xs text-zinc-400 mt-1.5">{ep.description}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5 bg-[#09090b] border border-[#222229] p-4 flex flex-col justify-between min-h-[260px]">
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-[#1d1d24]">
                    <span className="text-xs font-semibold text-zinc-200 flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-[#C81D25]" />
                      Response Inspector
                    </span>
                    <span className="text-xs font-mono-code text-zinc-400">
                      {testedEndpoint ? `HTTP ${testedEndpoint.status}` : 'Idle'}
                    </span>
                  </div>
                  <pre className="mt-3 text-xs font-mono-code text-zinc-300 whitespace-pre-wrap leading-relaxed">
                    {testedEndpoint
                      ? JSON.stringify(
                          {
                            ok: true,
                            endpoint: `${testedEndpoint.method} ${testedEndpoint.path}`,
                            status: testedEndpoint.status,
                            latency: `${testedEndpoint.latencyMs}ms`,
                            auth: 'Bearer JWT (RBAC verified)',
                            service: project.title,
                            stack: project.techStack,
                          },
                          null,
                          2
                        )
                      : 'Select an endpoint on the left to inspect its live JSON contract and RBAC middleware verification.'}
                  </pre>
                </div>
                <div className="pt-3 mt-4 border-t border-[#1d1d24] text-xs text-zinc-500 font-mono-code">
                  Tested with Postman · Express.js Validation Middleware
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
