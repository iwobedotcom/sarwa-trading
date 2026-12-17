export default function PageHeader({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4 md:mb-8">
      <div>
        <h1 className="text-[28px] leading-tight font-semibold tracking-tight md:text-[34px]">
          {title}
        </h1>
        {description ? (
          <p className="mt-1.5 text-sm text-muted md:text-[15px]">
            {description}
          </p>
        ) : null}
      </div>
      {children}
    </div>
  );
}
