import { Container } from '@/components/ui/container';

export function PageBanner({ title, text }: { title: string; text: string }) {
  return (
    <Container className="pt-6">
      <div className="animate-rise border-y border-line py-4">
        <h1 className="border-l-4 border-brand pl-3 font-display text-3xl font-black uppercase leading-none">{title}</h1>
        <p className="mt-1.5 pl-4 text-sm text-muted">{text}</p>
      </div>
    </Container>
  );
}
