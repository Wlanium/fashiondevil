'use client';

import { useQuery } from '@apollo/client/react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { gql } from '@apollo/client';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { editions } from '@/lib/editions';

const GET_PAGE = gql`
  query GetPage($slug: String!) {
    page(slug: $slug) {
      id
      title
      slug
      content
      seoTitle
      seoDescription
    }
  }
`;

function parseContent(content: string | undefined | null): string {
  if (!content) return '';
  try {
    const parsed = JSON.parse(content);
    if (parsed.blocks) {
      return parsed.blocks
        .map((block: { type: string; data: { text?: string } }) => {
          if (block.type === 'paragraph' && block.data?.text) {
            return `<p class="mb-4">${block.data.text}</p>`;
          }
          if (block.type === 'header' && block.data?.text) {
            return `<h2 class="text-2xl font-light mb-4 mt-8">${block.data.text}</h2>`;
          }
          return '';
        })
        .filter(Boolean)
        .join('\n');
    }
    return content;
  } catch {
    return content;
  }
}

export default function PageContent() {
  const params = useParams();
  const slug = params.slug as string;
  const theme = editions.claude;

  const { data, loading, error } = useQuery(GET_PAGE, {
    variables: { slug },
  });

  const page = data?.page;

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl animate-pulse">...</div>
          <p className="mt-4 text-sm text-gray-500">Lade Seite...</p>
        </div>
      </div>
    );
  }

  if (error || !page) {
    return (
      <div className="min-h-screen bg-[#0a0a0a]">
        <Header theme={theme} />
        <main className="pt-32 pb-16 px-8">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-3xl font-light text-white mb-4">Seite nicht gefunden</h1>
            <p className="text-gray-500 mb-8">Die angeforderte Seite existiert leider nicht.</p>
            <Link href="/" className="text-sm underline" style={{ color: theme.accent }}>
              Zurück zur Startseite
            </Link>
          </div>
        </main>
        <Footer theme={theme} />
      </div>
    );
  }

  const htmlContent = parseContent(page.content);

  return (
    <div className="min-h-screen" style={{ background: theme.bg }}>
      <Header theme={theme} />

      <main className="pt-32 pb-16 px-8">
        <div className="max-w-3xl mx-auto">
          <nav className="mb-8">
            <ol className="flex items-center gap-2 text-xs tracking-[0.15em] uppercase font-light" style={{ color: theme.muted }}>
              <li>
                <Link href="/" className="hover:opacity-70 transition-opacity">Home</Link>
              </li>
              <li>/</li>
              <li className="text-white">{page.title}</li>
            </ol>
          </nav>

          <h1 className="text-4xl md:text-5xl font-extralight text-white mb-12">
            {page.title}
          </h1>

          <div
            className="prose prose-invert prose-sm max-w-none font-light leading-relaxed"
            style={{ color: theme.muted }}
            dangerouslySetInnerHTML={{ __html: htmlContent }}
          />
        </div>
      </main>

      <Footer theme={theme} />
    </div>
  );
}
