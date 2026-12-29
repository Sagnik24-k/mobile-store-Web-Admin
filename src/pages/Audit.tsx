import { call } from "../api-client/index.ts";
import { useInfiniteQuery } from "@tanstack/react-query";
import { Button, Loaded, PageTitle } from "../components/ui";
import { describe, showValue } from "../lib/audit";
import { useDateTime } from "../lib/brand";
import { api } from "../lib/session";

export function Audit() {
  const dateTime = useDateTime();
  const audit = useInfiniteQuery({
    queryKey: ["audit", "all"],
    initialPageParam: undefined as number | undefined,
    queryFn: ({ pageParam: before }) => call(api.GET("/api/v1/audit-log", { params: { query: { before } } })),
    getNextPageParam: (page) => page.at(-1)?.id,
  });
  return (
    <>
      <PageTitle>Audit log</PageTitle>
      <Loaded query={audit}>
        {({ pages }) => (
          <>
            <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
              {pages.flat().map((entry) => (
                <li key={entry.id} className="px-5 py-3">
                  <div className="flex flex-wrap justify-between gap-x-4">
                    <span className="font-medium">{describe(entry)}</span>
                    <span className="text-sm text-slate-500">
                      {entry.actor_code}, {dateTime(entry.at)}
                    </span>
                  </div>
                  {entry.old && entry.new && (
                    <ul className="mt-1 text-sm break-words text-slate-600">
                      {Object.keys(entry.new).map((field) => (
                        <li key={field}>
                          {field.replaceAll("_", " ")}: {showValue(entry.old?.[field])} → {showValue(entry.new?.[field])}
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
            {audit.hasNextPage && (
              <Button look="plain" className="mt-4" busy={audit.isFetchingNextPage} onClick={() => audit.fetchNextPage()}>
                Show older
              </Button>
            )}
          </>
        )}
      </Loaded>
    </>
  );
}
