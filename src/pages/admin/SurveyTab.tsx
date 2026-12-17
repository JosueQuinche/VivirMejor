import { useQuery } from '@tanstack/react-query'
import { ClipboardList, Download } from 'lucide-react'
import { EmptyState, ErrorState, PageLoader } from '@/components/States'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { SURVEY_QUESTIONS } from '@/data/survey'
import { downloadCsv, toCsv } from '@/lib/csv'
import { getAdminApi } from '@/services'

export function SurveyTab() {
  const responses = useQuery({
    queryKey: ['admin', 'survey'],
    queryFn: () => getAdminApi().listSurveyResponses(),
  })

  if (responses.isLoading) return <PageLoader />
  if (responses.error)
    return <ErrorState error={responses.error} onRetry={() => responses.refetch()} />
  const rows = responses.data ?? []

  const exportCsv = () => {
    const headers = ['Fecha', ...SURVEY_QUESTIONS.map((q) => q.label)]
    const data = rows.map((r) => [
      new Date(r.createdAt).toLocaleString('es-EC'),
      ...SURVEY_QUESTIONS.map((q) => r.answers[q.id] ?? ''),
    ])
    downloadCsv(
      `encuesta-vivir-mejor-${new Date().toISOString().slice(0, 10)}.csv`,
      toCsv(headers, data),
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-muted-foreground">
          {rows.length} {rows.length === 1 ? 'respuesta' : 'respuestas'} de la encuesta de
          satisfacción
        </p>
        <Button onClick={exportCsv} disabled={rows.length === 0}>
          <Download /> Descargar en Excel (CSV)
        </Button>
      </div>
      {rows.length === 0 ? (
        <EmptyState icon={ClipboardList} title="Aún no hay respuestas">
          Comparte el enlace <b>/encuesta</b> con los participantes del piloto.
        </EmptyState>
      ) : (
        <Card>
          <CardContent className="overflow-x-auto p-0 sm:p-0">
            <table className="w-full min-w-[720px] text-sm">
              <thead className="text-muted-foreground text-left">
                <tr className="border-b">
                  <th className="p-3 font-semibold">Fecha</th>
                  {SURVEY_QUESTIONS.map((q, i) => (
                    <th key={q.id} className="p-3 font-semibold" title={q.label}>
                      P{i + 1}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className="border-b align-top last:border-0">
                    <td className="p-3 whitespace-nowrap">
                      {new Date(r.createdAt).toLocaleDateString('es-EC')}
                    </td>
                    {SURVEY_QUESTIONS.map((q) => (
                      <td key={q.id} className="max-w-56 p-3">
                        {r.answers[q.id] ?? '—'}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}
      <ol className="text-muted-foreground list-inside list-decimal space-y-1 text-xs">
        {SURVEY_QUESTIONS.map((q) => (
          <li key={q.id}>{q.label}</li>
        ))}
      </ol>
    </div>
  )
}
