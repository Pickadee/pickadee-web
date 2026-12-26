import { generateStaticParamsFor, importPage } from "nextra/pages";
import { useMDXComponents as getMDXComponents } from "@/mdx-components";

// Every help page: /docs and /docs/<section>/<page>, one per Markdown file in content/.
export const generateStaticParams = generateStaticParamsFor("mdxPath");

type Props = { params: Promise<{ mdxPath?: string[] }> };

export async function generateMetadata(props: Props) {
  const { mdxPath } = await props.params;
  const { metadata } = await importPage(mdxPath);
  // The help home page is already called "Pickadee help": no "| Pickadee help" after it.
  return mdxPath?.length ? metadata : { ...metadata, title: { absolute: metadata.title } };
}

const Wrapper = getMDXComponents().wrapper;

export default async function Page(props: Props) {
  const params = await props.params;
  const { default: MDXContent, toc, metadata, sourceCode } = await importPage(params.mdxPath);
  return (
    <Wrapper toc={toc} metadata={metadata} sourceCode={sourceCode}>
      <MDXContent {...props} params={params} />
    </Wrapper>
  );
}
