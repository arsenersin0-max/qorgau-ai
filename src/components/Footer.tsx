export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white py-5 no-print">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="leading-relaxed">
          Сервис носит информационно-аналитический характер и помогает выявлять индикаторы риска для
          последующей ручной проверки.
        </p>
        <span className="shrink-0 font-medium text-slate-600">
          Qorgau AI · Трек «Антикоррупция» · Экибастуз
        </span>
      </div>
    </footer>
  );
}
