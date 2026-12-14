type FormProps = {
  fields: string[];
  initial?: unknown;
};

export function Form({ fields, initial }: FormProps) {
  const record = (initial ?? {}) as Record<string, unknown>;

  return (
    <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
      {fields.map((field) => {
        const [name, type = 'text'] = field.split(':');
        const label = name.charAt(0).toUpperCase() + name.slice(1);

        return (
          <label key={name} className="block text-sm">
            <span className="mb-1 block font-medium text-slate-300">{label}</span>
            <input
              type={type === 'number' ? 'number' : 'text'}
              defaultValue={record[name] == null ? '' : String(record[name])}
              className="w-full rounded-md border border-hairline px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </label>
        );
      })}
      <button
        type="submit"
        className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-on-ink hover:bg-blue-700"
      >
        Simpan
      </button>
    </form>
  );
}
