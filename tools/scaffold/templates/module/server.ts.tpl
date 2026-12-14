/**
 * ============================================================================
 * DATA & AKSI SERVER : {{title}} ({{page}})
 * ============================================================================
 * - loader() : Dipanggil saat halaman dibuka (GET) untuk mengambil data.
 * - action() : Dipanggil saat form dikirim (POST) untuk simpan/ubah/hapus.
 * ============================================================================
 */
import type { LoaderFunctionArgs, ActionFunctionArgs } from "react-router";
import { getPermissions } from "{{alias}}/builder/auth";
import type { {{Name}}{{Page}}Data } from "{{alias}}/modules/{{name}}/constant";

export async function loader({ params, request }: LoaderFunctionArgs): Promise<{{Name}}{{Page}}Data> {
  const permissions = await getPermissions(request);
  // TODO: Hubungkan dengan {{alias}}/builder/api atau {{alias}}/builder/query
  {{loaderReturn}}
}

export async function action({ request }: ActionFunctionArgs) {
  const formData = await request.formData();
  const intent = String(formData.get("_intent") ?? "");

  // TODO: Hubungkan dengan {{alias}}/builder/action (defineActions)
  return { ok: true, intent };
}
