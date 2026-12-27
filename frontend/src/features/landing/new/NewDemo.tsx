import { useMutation } from '@tanstack/react-query'
import { CheckCircle2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { toApiError } from '@/lib/apiError'
import { describeError } from '@/lib/errors'
import { Button } from '@/shared/components/ui/button'
import { applyApiFieldErrors, useZodForm } from '@/shared/components/ui/form'
import { Form, FormField } from '@/shared/components/ui/form-field'
import { Input, Textarea } from '@/shared/components/ui/input'
import { submitLead } from '../api'
import { DEMO_HEAD } from '../content'
import { LEAD_FIELDS, leadSchema, toLeadRequest } from '../leadSchema'
import { Reveal } from './Reveal'
import { SectionHead } from './SectionHead'
import { nlFormButton } from './ui'

const EMPTY = {
  name: '',
  email: '',
  phone: '',
  communityName: '',
  size: '',
  message: '',
  website: '',
}

/**
 * The same form as the old page (same endpoint, fields, validation, honeypot, success and error
 * states), on a raised panel. The gold thread ends at the top of this section (data-thread="end").
 */
export default function NewDemo() {
  const form = useZodForm(leadSchema, { defaultValues: EMPTY })
  const [sentTo, setSentTo] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const success = useRef<HTMLDivElement>(null)

  const mutation = useMutation({
    mutationFn: submitLead,
    meta: { silent: true }, // errors are shown inline, next to the form
  })

  useEffect(() => {
    if (sentTo) success.current?.focus()
  }, [sentTo])

  return (
    <section aria-labelledby="demo-title" className="py-20 sm:py-28">
      <span aria-hidden="true" data-thread="end" className="absolute left-0 size-0" />
      <div className="container grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="grid content-start gap-6 lg:col-span-5">
          <SectionHead
            id="demo-title"
            eyebrow={DEMO_HEAD.eyebrow}
            title={DEMO_HEAD.title}
            intro={DEMO_HEAD.intro}
          />
          <ul className="grid gap-2 text-nl-text">
            {DEMO_HEAD.bullets.map((text) => (
              <li key={text} className="flex gap-2">
                <CheckCircle2
                  aria-hidden="true"
                  className="mt-0.5 size-5 shrink-0 text-nl-accent-text"
                />
                {text}
              </li>
            ))}
          </ul>
        </div>

        <Reveal className="lg:col-span-7">
          <div className="nl-scope rounded-card border border-nl-input/60 bg-nl-surface p-6 shadow-lift sm:p-8">
            {sentTo ? (
              <div
                ref={success}
                tabIndex={-1}
                role="status"
                className="grid gap-3 text-center outline-none"
              >
                <CheckCircle2 aria-hidden="true" className="mx-auto size-10 text-nl-ok" />
                <h3 className="font-heading text-2xl font-semibold text-nl-text">Thank you</h3>
                <p className="text-nl-text">
                  We have your request. We will write to <strong>{sentTo}</strong> to arrange the
                  demo.
                </p>
                <div>
                  <Button
                    variant="secondary"
                    className="border-nl-input text-nl-text hover:bg-nl-sunken"
                    onClick={() => {
                      form.reset(EMPTY)
                      setSentTo(null)
                    }}
                  >
                    Send another request
                  </Button>
                </div>
              </div>
            ) : (
              <Form {...form}>
                <form
                  noValidate
                  aria-label="Request a demo"
                  className="relative grid gap-5"
                  onSubmit={(event) => {
                    setFormError(null)
                    void form.handleSubmit(async (values) => {
                      try {
                        await mutation.mutateAsync(toLeadRequest(values))
                        setSentTo(values.email)
                      } catch (error) {
                        const unmatched = applyApiFieldErrors(form, error, LEAD_FIELDS)
                        const problem = toApiError(error)
                        // Field problems are shown on the fields; anything else (rate limit,
                        // server, network) is said once above the button.
                        if (
                          problem.code !== 'VALIDATION_FAILED' ||
                          Object.keys(unmatched).length > 0
                        ) {
                          setFormError(describeError(problem))
                        }
                      }
                    })(event)
                  }}
                >
                  <div className="grid gap-5 sm:grid-cols-2">
                    <FormField control={form.control} name="name" label="Your name" required>
                      {({ field, control }) => (
                        <Input autoComplete="name" {...field} {...control} />
                      )}
                    </FormField>
                    <FormField control={form.control} name="email" label="Email" required>
                      {({ field, control }) => (
                        <Input type="email" autoComplete="email" {...field} {...control} />
                      )}
                    </FormField>
                    <FormField
                      control={form.control}
                      name="phone"
                      label="Phone"
                      description="Optional"
                    >
                      {({ field, control }) => (
                        <Input type="tel" autoComplete="tel" {...field} {...control} />
                      )}
                    </FormField>
                    <FormField
                      control={form.control}
                      name="communityName"
                      label="Community name"
                      description="Optional"
                    >
                      {({ field, control }) => (
                        <Input autoComplete="organization" {...field} {...control} />
                      )}
                    </FormField>
                  </div>
                  <FormField
                    control={form.control}
                    name="size"
                    label="Approximate number of members"
                    description="Optional. A rough number is fine."
                  >
                    {({ field, control }) => (
                      <Input
                        inputMode="numeric"
                        autoComplete="off"
                        className="sm:max-w-48"
                        {...field}
                        {...control}
                      />
                    )}
                  </FormField>
                  <FormField
                    control={form.control}
                    name="message"
                    label="Anything we should know?"
                    description="Optional"
                  >
                    {({ field, control }) => <Textarea {...field} {...control} />}
                  </FormField>

                  {/* Honeypot: off-screen and hidden from assistive tech. Real visitors never see it. */}
                  <div
                    aria-hidden="true"
                    className="absolute -start-[9999px] h-0 w-0 overflow-hidden"
                  >
                    <label>
                      Leave this field empty
                      <input
                        type="text"
                        tabIndex={-1}
                        autoComplete="off"
                        {...form.register('website')}
                      />
                    </label>
                  </div>

                  {formError ? (
                    <p
                      role="alert"
                      className="rounded border border-danger/30 bg-danger-50 p-3 text-sm font-medium text-danger"
                    >
                      {formError}
                    </p>
                  ) : null}
                  <div>
                    <Button
                      type="submit"
                      size="lg"
                      className={nlFormButton}
                      loading={form.formState.isSubmitting}
                    >
                      Request a demo
                    </Button>
                  </div>
                </form>
              </Form>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  )
}
