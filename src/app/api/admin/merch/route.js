import { NextResponse } from 'next/server'
import { isAdminAuthorized } from '@/lib/admin-auth'
import { listMerchOrders, merchAvailability } from '@/lib/merch-orders'

// Every pop-up shop order plus what is left on the shelf, for /admin.
export async function GET(request) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const [orders, availability] = await Promise.all([listMerchOrders(), merchAvailability()])
    return NextResponse.json({ orders, ...availability })
  } catch (error) {
    console.error('admin merch list failed:', error)
    return NextResponse.json({ error: 'Could not load orders.' }, { status: 500 })
  }
}
