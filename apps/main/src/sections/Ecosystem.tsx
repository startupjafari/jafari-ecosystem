import { Section } from '@jafari/design-system';
import { Reveal, stagger } from '@jafari/animations';
import { productList } from '@jafari/shared-utils';
import { ProductCard } from '../components/ProductCard';

export function Ecosystem() {
  return (
    <Section
      id="products"
      eyebrow="Ecosystem"
      title="Four products, one standard."
      description="Each product lives in its own repository, ships on its own schedule and shows its real stage. What they share is the brand, the design system and the way they are built."
    >
      <ul className="grid gap-4 md:grid-cols-2 lg:gap-5">
        {productList().map((product, i) => (
          <Reveal as="li" key={product.id} delay={stagger(i % 2)} className="min-w-0">
            <ProductCard product={product} />
          </Reveal>
        ))}
      </ul>
    </Section>
  );
}
