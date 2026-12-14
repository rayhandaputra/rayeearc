type TabsProps = {
  tabs: string[];
};

export function Tabs({ tabs }: TabsProps) {
  return (
    <div>
      <div className="flex gap-1 border-b border-hairline" role="tablist">
        {tabs.map((tab, idx) => (
          <span
            key={tab}
            role="tab"
            aria-selected={idx === 0}
            className={`rounded-t-md px-4 py-2 text-sm font-medium capitalize ${
              idx === 0
                ? 'border-b-2 border-blue-600 text-blue-700'
                : 'text-muted'
            }`}
          >
            {tab}
          </span>
        ))}
      </div>
      <div className="pt-4 text-sm text-muted">
        Konten tab akan ditampilkan di sini.
      </div>
    </div>
  );
}
