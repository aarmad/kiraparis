import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getCollection,
  getColorSiblings,
  getProduct,
  getProducts,
  getRelated,
} from "@/lib/commerce";
import { site } from "@/lib/site";
import { ProductGallery } from "@/components/product/product-gallery";
import { ProductInfo } from "@/components/product/product-info";
import { ProductCard } from "@/components/product/product-card";
import Image from "next/image";

export function generateStaticParams() {
  return getProducts().map((p) => ({ handle: p.handle }));
}

export async function generateMetadata({ params }: { params: Promise<{ handle: string }> }): Promise<Metadata> {
  const { handle } = await params;
  const p = getProduct(handle);
  if (!p) return {};
  return {
    title: p.seo.title,
    description: p.seo.description,
    alternates: { canonical: `/produits/${p.handle}` },
    openGraph: { images: [{ url: p.images[0].src, alt: p.images[0].alt }] },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params;
  const product = getProduct(handle);
  if (!product) notFound();
  const collection = getCollection(product.collection)!;
  const siblings = getColorSiblings(product);
  const related = getRelated(product, 4);
  const pairing = related.find((p) => p.category !== product.category) ?? related[0];
  // Grande photo du bloc éditorial : une photo portée du produit, sinon le visuel de sa collection.
  const lifestyle = product.images.find((i) => i.kind === "lifestyle");
  const editorial = lifestyle
    ? { src: lifestyle.src, alt: lifestyle.alt, zoom: lifestyle.zoom }
    : { src: collection.image.src, alt: collection.image.alt, zoom: undefined };

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${product.name} ${product.color.name}`,
    description: product.description.join(" "),
    image: product.images.map((i) => `${site.url}${i.src}`),
    brand: { "@type": "Brand", name: "KIRA Paris" },
    color: product.color.name,
    material: product.specs.find((s) => /coton|polyester|denim/i.test(s)),
    offers: product.variants.map((v) => ({
      "@type": "Offer",
      sku: v.id,
      name: `Taille ${v.size}`,
      price: (product.price / 100).toFixed(2),
      priceCurrency: "EUR",
      availability: v.available ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: `${site.url}/produits/${product.handle}`,
    })),
  };
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Accueil", item: site.url },
      { "@type": "ListItem", position: 2, name: collection.title, item: `${site.url}/collections/${collection.handle}` },
      { "@type": "ListItem", position: 3, name: product.name },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([jsonLd, breadcrumb]) }} />

      <div className="md:grid md:grid-cols-2 md:items-start">
        <ProductGallery product={product} />
        <div className="px-4 pb-10 pt-5 md:sticky md:top-[100px] md:px-3 md:pb-12 md:pt-6 lg:px-4 xl:pr-6">
          <ProductInfo product={product} siblings={siblings} pairing={pairing} dropLabel={collection.kicker} />
        </div>
      </div>

      <section aria-labelledby="look" className="pt-10 md:pt-12">
        <h2 id="look" className="mb-4 text-center font-display text-[16px] md:mb-5 md:text-[18px]">
          Ça pourrait te plaire
        </h2>
        <ul className="grid grid-cols-2 gap-x-[3px] gap-y-6 md:grid-cols-4">
          {related.map((p) => (
            <li key={p.handle}>
              <ProductCard product={p} sizes="(min-width: 768px) 25vw, 50vw" className="[&>h3]:px-2.5 [&>p]:px-2.5 [&>ul]:px-2.5 [&_h3]:font-normal" />
            </li>
          ))}
        </ul>
      </section>

      {/* Bloc éditorial : texte de marque + grande photo portée */}
      <section aria-labelledby="marque" className="mt-10 grid md:grid-cols-2 md:items-center">
        <div className="order-2 px-4 py-10 text-[13px] leading-relaxed md:order-1 md:px-6 md:py-0 lg:pr-16">
          <h2 id="marque" className="font-bold">
            Bienvenue chez KIRA Paris, marque streetwear née de Kirané et portée à Paris.
          </h2>
          <p className="mt-3">
            KIRA vient de Kirané, un village du Mali. La culture soninké est riche, élégante, intemporelle — et trop peu représentée :
            KIRA Paris la fait vivre dans le présent, dans la rue, sur toi.
          </p>
          <p className="mt-3">
            Des pièces épaisses, brodées, pensées pour durer. Pour ceux qui savent d&apos;où ils viennent — et où ils vont.
          </p>
        </div>
        <div className="relative order-1 aspect-[3/4] overflow-hidden md:order-2">
          <Image
            src={editorial.src}
            alt={editorial.alt}
            fill
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover"
            style={{ objectPosition: "50% 30%", ...(editorial.zoom ? { scale: String(editorial.zoom) } : {}) }}
          />
        </div>
      </section>
    </>
  );
}
