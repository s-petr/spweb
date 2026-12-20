import LinkButtons from '@/components/home/link-buttons'
import PageHeading from '@/components/shared/page-heading'
import { Card, CardContent } from '@/components/ui/card'

export default function Home() {
  return (
    <Card className='size-full border-none bg-linear-to-b from-muted/75 to-card px-4 py-8'>
      <CardContent className='flex flex-col items-center gap-y-8 px-0'>
        <PageHeading className='sr-only'>About Me</PageHeading>
        <LinkButtons />

        <section className='flex max-w-200 flex-col gap-8 text-justify text-lg'>
          <p>
            I am a software engineer with over seven years of experience in
            fintech and online payments. My work spans web development, payment
            integrations and product ownership. I've built checkout interfaces
            for international merchants, developed internal tools for
            engineering and QA teams, and worked on the integration of hundreds
            of payment methods.
          </p>

          <p>
            I specialize in the JavaScript and TypeScript ecosystem, primarily
            working with React and Node.js. I also enjoy working with Go for
            backend development and have experience maintaining PHP
            applications. I'm particularly interested in developer tooling,
            automation and AI-assisted software development. I regularly
            experiment with coding agents and explore ways to make them more
            effective at solving real engineering problems.
          </p>

          <p>
            Simplicity and freedom are central to my personal philosophy. I
            prefer open-source software, self-hosted infrastructure and
            solutions that minimize reliance on proprietary services. I value
            straightforward architecture, minimal dependencies and code that is
            easy to understand, maintain and reuse. I enjoy finding simple
            solutions to complicated problems.
          </p>

          <p>
            I hold a Master's degree in Chemistry from the University of Oxford
            and an MBA from the Cyprus Institute of Marketing. My professional
            background spans chemistry, data analytics and financial technology.
            I'm bilingual in English and Russian, a second-generation immigrant
            with roots in Russia and Ukraine, and have lived and worked in
            several cities across Western Europe, currently based in Cyprus.
          </p>
        </section>
      </CardContent>
    </Card>
  )
}
