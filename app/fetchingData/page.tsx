import { revalidatePath } from 'next/cache'
import { Button } from '@/components/ui/button'
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'

const API = 'https://6aaa8a8cff4dd5698b4eaaba.mockapi.io/data'

type Item = {
    id: string
    name: string
    email?: string
    age?: number | string
}

async function getData(): Promise<Item[]> {
    const response = await fetch(API, { cache: 'no-store' })
    return response.json()
}

async function addItem(formData: FormData) {
    'use server'

    const name = formData.get('name')
    const email =formData.get('email')
    const age = formData.get('age')

    await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, age }),
    })

    revalidatePath('/fetchingData')
}

async function editItem(id: string, formData: FormData) {
    'use server'

    const name = formData.get('name')
    const email = formData.get('email')
    const age = Number(formData.get('age'))

    await fetch(`${API}/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, age }),
    })

    revalidatePath('/fetchingData')
}

async function handleSubmit(id: string) {
    'use server'
    await fetch(`${API}/${encodeURIComponent(id)}`, {
        method: 'DELETE',
    })
    revalidatePath('/fetchingData')
}

export default async function Page() {
    const data = await getData()
    return (
        <div className="mx-auto grid max-w-4xl gap-4 p-4 sm:p-6">
            <div className="flex items-center justify-between gap-4">
                <Dialog>
                    <DialogTrigger render={<Button />}>Add</DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle className="sr-only">Add</DialogTitle>
                        </DialogHeader>

                        <form action={addItem} className="grid gap-4">
                            <div className="grid gap-1.5">
                                <label htmlFor="item-name">Ном</label>
                                <Input id="item-name" name="name" autoComplete="name" required />
                            </div>
                            <div className="grid gap-1.5">
                                <label htmlFor="item-email">Email</label>
                                <Input id="item-email" name="email" type="email" autoComplete="email" required />
                            </div>
                            <div className="grid gap-1.5">
                                <label htmlFor="item-age">Синну сол</label>
                                <Input id="item-age" name="age" type="number" min="0" step="1" required />
                            </div>

                            <DialogFooter>
                                <Button type="submit">Сабт кардан</Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="rounded-lg border">
                <Table className="w-[1000px]">
                    <TableHeader>
                        <TableRow>
                            <TableHead>Ном</TableHead>
                            <TableHead>Email</TableHead>
                            <TableHead>Синну сол</TableHead>
                            <TableHead>Амалҳо</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {data.map((el) => (
                            <TableRow key={el.id}>
                                <TableCell className="font-medium">{el.name}</TableCell>
                                <TableCell>{el.email || '—'}</TableCell>
                                <TableCell>{el.age ?? '—'}</TableCell>
                                <TableCell className="text-right">
                                    <div className="flex items-center justify-end gap-2">
                                        <Dialog>
                                            <DialogTrigger render={<Button />}>Edit</DialogTrigger>
                                            <DialogContent>
                                                <DialogTitle className="sr-only">Edit</DialogTitle>

                                                <form action={editItem.bind(null, el.id)} className="grid gap-4">
                                                    <label className="grid gap-1.5">
                                                        Ном
                                                        <Input name="name" defaultValue={el.name} autoComplete="name" required />
                                                    </label>
                                                    <label className="grid gap-1.5">
                                                        Email
                                                        <Input name="email" type="email" defaultValue={el.email} autoComplete="email" required />
                                                    </label>
                                                    <label className="grid gap-1.5">
                                                        Синну сол
                                                        <Input name="age" type="number" min="0" step="1" defaultValue={el.age} required />
                                                    </label>

                                                    <DialogFooter>
                                                        <Button type="submit">Сабт кардан</Button>
                                                    </DialogFooter>
                                                </form>
                                            </DialogContent>
                                        </Dialog>
                                        <form action={handleSubmit.bind(null, el.id)}>
                                            <Button type="submit" size="sm" variant="destructive" aria-label={`Delete ${el.name}`}>
                                                Delete
                                            </Button>
                                        </form>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </div>
    )
}
