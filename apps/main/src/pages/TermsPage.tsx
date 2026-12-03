import { productList } from '@jafari/shared-utils';
import { LegalLayout } from '../components/LegalLayout';
import { EXTERNAL, GITHUB_ORG_LABEL, GITHUB_ORG_URL } from '../data/links';
import { PRODUCT_FACTS } from '../data/products';

export function TermsPage() {
  const products = productList();
  return (
    <LegalLayout
      title="Terms of service"
      lead="The rules for using the JAFARI websites. The software itself is covered by the licence in each product’s repository."
      summary={[
        'Use the sites freely to read about and evaluate JAFARI products.',
        'Software licences are set per repository: Charts MIT, Storage Apache-2.0.',
        'Nano and Terminal have no licence yet: source viewable, all rights reserved.',
        'Site content is provided as is, without warranty.',
      ]}
    >
      <h2>These terms</h2>
      <p>
        These terms apply to the JAFARI websites at jafari.tech and its product subdomains. By using
        the sites you accept them. If you do not accept them, please do not use the sites.
      </p>

      <h2>Using the sites</h2>
      <p>
        You may read, link to and share the pages, and use the information on them to evaluate and
        work with JAFARI products. Please do not try to disrupt the sites, gain access to systems
        behind them, or present their content as your own.
      </p>

      <h2>Product software and licences</h2>
      <p>
        The websites describe the products; they do not license them. Each product’s software is
        governed by the licence in its own repository, and that licence takes precedence over
        anything on these sites.
      </p>
      <ul>
        {products.map((product) => (
          <li key={product.id}>
            <strong>{product.name}:</strong> {PRODUCT_FACTS[product.id].licenceDetail}{' '}
            <a href={product.repository} {...EXTERNAL}>
              Repository
              <span className="sr-only"> of {product.name} on GitHub (opens in a new tab)</span>
            </a>
          </li>
        ))}
      </ul>
      <p>
        Where no licence has been chosen, being able to read the source does not give you the right
        to use, copy, modify or redistribute it. Third-party components inside each product keep
        their own licences.
      </p>

      <h2>Content on the sites</h2>
      <p>
        Product facts on the sites come from the product repositories, and measurements are quoted
        with the conditions they were taken under. Still, the content is provided “as is”, for
        information, without warranty of any kind: it can be incomplete or out of date, and products
        change between releases. The repository is the reference when the two disagree.
      </p>
      <p>
        Interface previews, figures and sample sessions on the sites are illustrations built from
        documented interfaces. They do not run the products.
      </p>

      <h2>Links to other websites</h2>
      <p>
        The sites link to GitHub and npm. Those services are run by third parties under their own
        terms, and JAFARI is not responsible for their content or availability.
      </p>

      <h2>The JAFARI name and marks</h2>
      <p>
        The JAFARI name, logo, monogram and product marks identify JAFARI and its products. The
        software licences of Charts and Storage apply to their code; they do not grant permission to
        use these names or marks in a way that suggests endorsement by JAFARI. You may refer to the
        products by name to describe them accurately.
      </p>

      <h2>Changes to these terms</h2>
      <p>
        These terms may change as the sites change. The date at the top shows the latest version.
      </p>

      <h2>Contact</h2>
      <p>
        Questions about these terms can be raised as an issue in the relevant repository of the{' '}
        <a href={GITHUB_ORG_URL} {...EXTERNAL}>
          {GITHUB_ORG_LABEL}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>{' '}
        organisation on GitHub.
      </p>
    </LegalLayout>
  );
}
