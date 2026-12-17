import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Download, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import { OrderView, OrderViewSkeleton } from '@/components/order/OrderView';
import { useOrder } from '@/components/order/useOrder';
import { useCartStore } from '@/store/cartStore';
import { productService } from '@/services/productService';
import { Button } from '@/components/ui/Button';
import NotFound from './NotFound';

export default function OrderDetail() {
  const { id } = useParams();
  const order = useOrder(id);
  const addItem = useCartStore((s) => s.addItem);
  const openDrawer = useCartStore((s) => s.openDrawer);
  const bumpCart = useCartStore((s) => s.bumpCart);

  if (order === undefined) return <OrderViewSkeleton />;
  if (order === null) return <NotFound />;

  const reorder = () => {
    // Reorder at today's catalogue prices, not the prices stored on the old order.
    const lines = order.items.map((i) => ({ ...i, product: productService.peek(i.product.id) ?? i.product }));
    const available = lines.filter((i) => i.product.inStock);
    available.forEach(({ product, quantity, size, flavour, message }) => addItem({ product, quantity, size, flavour, message }));
    const skipped = order.items.length - available.length;
    bumpCart();
    openDrawer(false);
    toast.success(`Added ${available.length} ${available.length === 1 ? 'item' : 'items'} to your cart`, {
      description: skipped ? `${skipped} sold-out item(s) skipped.` : undefined,
    });
  };

  return (
    <>
      <div className="mx-auto max-w-3xl px-4 pt-4 sm:px-6 print:hidden">
        <Link to="/orders" className="inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-ink">
          <ArrowLeft className="h-4 w-4" aria-hidden /> All orders
        </Link>
      </div>
      <OrderView
        order={order}
        actions={
          <>
            <Button size="lg" onClick={reorder}>
              <RotateCcw className="h-4 w-4" aria-hidden /> Reorder
            </Button>
            <Button variant="secondary" size="lg" onClick={() => window.print()}>
              <Download className="h-4 w-4" aria-hidden /> Download invoice
            </Button>
          </>
        }
      />
    </>
  );
}
