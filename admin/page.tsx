import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { currentUser } from '@/lib/auth';
import { ensureAdmin } from '@/lib/rbac';
import { db } from '@/lib/db';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

async function createTemplate(formData: FormData) {
  'use server';
  const user = await currentUser();
  ensureAdmin(user);

  const name = formData.get('name')?.toString() ?? '';
  const slug = formData.get('slug')?.toString() ?? '';
  const prompt = formData.get('prompt')?.toString() ?? '';
  const description = formData.get('description')?.toString() ?? '';
  const costCredits = Number(formData.get('costCredits') ?? 5);
  const params = formData.get('params')?.toString() ?? '{}';

  if (!name || !slug || !prompt) {
    throw new Error('Missing fields');
  }

  await db.template.create({
    data: {
      name,
      slug,
      prompt,
      description,
      engine: 'stability-sdxl',
      costCredits,
      params: JSON.parse(params)
    }
  });

  revalidatePath('/admin');
}

async function updateTemplate(formData: FormData) {
  'use server';
  const user = await currentUser();
  ensureAdmin(user);

  const id = formData.get('id')?.toString();
  if (!id) throw new Error('Missing template id');
  const costCredits = Number(formData.get('costCredits') ?? 5);
  const prompt = formData.get('prompt')?.toString() ?? '';
  const params = formData.get('params')?.toString() ?? '{}';

  await db.template.update({
    where: { id },
    data: {
      costCredits,
      prompt,
      params: JSON.parse(params)
    }
  });

  revalidatePath('/admin');
}

async function adjustCreditsAction(formData: FormData) {
  'use server';
  const adminUser = await currentUser();
  ensureAdmin(adminUser);

  const userId = formData.get('userId')?.toString();
  const amount = Number(formData.get('amount'));
  if (!userId || !Number.isFinite(amount)) {
    throw new Error('Invalid input');
  }

  await db.$transaction(async (tx) => {
    await tx.user.update({ where: { id: userId }, data: { credits: { increment: amount } } });
    await tx.creditLedger.create({
      data: {
        userId,
        delta: amount,
        reason: 'admin_adjust'
      }
    });
  });

  revalidatePath('/admin');
}

export default async function AdminPage() {
  const user = await currentUser();
  if (!user) {
    redirect('/sign-in');
  }
  if (user.role !== 'ADMIN') {
    redirect('/app');
  }

  const [templates, users, jobs, ledger] = await Promise.all([
    db.template.findMany({ orderBy: { name: 'asc' } }),
    db.user.findMany({ orderBy: { createdAt: 'desc' } }),
    db.job.findMany({ orderBy: { createdAt: 'desc' }, take: 10, include: { template: { select: { name: true } }, user: { select: { email: true } } } }),
    db.creditLedger.findMany({ orderBy: { createdAt: 'desc' }, take: 15, include: { user: { select: { email: true } } } })
  ]);

  return (
    <div className="space-y-10 px-6 py-10">
      <h1 className="text-3xl font-semibold text-white">Admin control center</h1>

      <section id="templates" className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-white">Create template</CardTitle>
            <CardDescription>New templates become instantly available to all users.</CardDescription>
          </CardHeader>
          <CardContent>
            <form action={createTemplate} className="space-y-4">
              <input name="name" placeholder="Template name" required />
              <input name="slug" placeholder="slug" required />
              <textarea name="description" placeholder="Description" rows={2} />
              <textarea name="prompt" placeholder="Prompt" rows={4} required />
              <textarea name="params" placeholder='Params JSON e.g. {"style_strength":0.8}' rows={3} />
              <input name="costCredits" type="number" min={1} defaultValue={5} />
              <Button type="submit" className="w-full">
                Save template
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-white">Existing templates</CardTitle>
            <CardDescription>Adjust costs and prompts.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6 max-h-[520px] overflow-y-auto pr-2">
            {templates.map((template) => (
              <form key={template.id} action={updateTemplate} className="space-y-2 rounded-xl border border-slate-800 bg-slate-900/60 p-4">
                <input type="hidden" name="id" value={template.id} />
                <div className="flex items-center justify-between text-sm text-slate-300">
                  <span className="font-medium text-white">{template.name}</span>
                  <span>{template.costCredits} credits</span>
                </div>
                <textarea name="prompt" defaultValue={template.prompt} rows={3} />
                <textarea name="params" defaultValue={JSON.stringify(template.params ?? {}, null, 2)} rows={3} />
                <input name="costCredits" type="number" min={1} defaultValue={template.costCredits} />
                <Button type="submit" variant="secondary" className="w-full">
                  Update
                </Button>
              </form>
            ))}
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle className="text-white">Users</CardTitle>
            <CardDescription>Grant or revoke credits.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {users.map((record) => (
              <form key={record.id} action={adjustCreditsAction} className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/60 p-4">
                <input type="hidden" name="userId" value={record.id} />
                <div className="flex-1">
                  <div className="text-sm font-medium text-white">{record.email}</div>
                  <div className="text-xs text-slate-400">Credits: {record.credits}</div>
                </div>
                <input name="amount" type="number" className="w-24" placeholder="±50" />
                <Button type="submit" size="sm">
                  Apply
                </Button>
              </form>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-white">Recent ledger entries</CardTitle>
            <CardDescription>Audit credit movements.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-slate-300">
            {ledger.map((entry) => (
              <div key={entry.id} className="rounded-lg border border-slate-800 bg-slate-900/50 p-3">
                <div className="flex justify-between text-xs text-slate-400">
                  <span>{entry.reason}</span>
                  <span>{entry.delta > 0 ? `+${entry.delta}` : entry.delta} credits</span>
                </div>
                <div className="text-xs text-slate-500">{entry.user.email}</div>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      <section>
        <Card>
          <CardHeader>
            <CardTitle className="text-white">Recent jobs</CardTitle>
            <CardDescription>Monitor queue health and failures.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-slate-300">
            {jobs.map((job) => (
              <div key={job.id} className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-medium text-white">{job.template.name}</span>
                  <span className="text-xs uppercase tracking-wide text-slate-400">{job.status}</span>
                </div>
                <div className="text-xs text-slate-400">User: {job.user.email}</div>
                {job.error && <div className="text-xs text-red-400">{job.error}</div>}
              </div>
            ))}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
