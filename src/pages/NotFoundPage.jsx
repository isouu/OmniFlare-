import Button from '../components/ui/Button.jsx';
import { useApp } from '../context/AppContext.jsx';

export function NotFoundPage() {
  const { t } = useApp();

  return (
    <section className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6">
      <div className="glass-card py-14 px-6 sm:px-12">
        <p className="text-sm font-semibold text-blue-700 dark:text-[#38BDF8]">{t.notFound.code}</p>
        <h1 className="mt-3 text-[32px] font-bold sm:text-[42px] text-slate-900 dark:text-[#F8FAFC]">
          {t.notFound.title}
        </h1>
        <p className="mt-3 mx-auto max-w-md text-base text-slate-600 dark:text-[#94A3B8]">
          {t.notFound.description}
        </p>
        <div className="mt-8">
          <Button variant="primary" to="/">
            {t.notFound.button}
          </Button>
        </div>
      </div>
    </section>
  );
}

export default NotFoundPage;
