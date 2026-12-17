import { Link, useParams } from 'react-router-dom';
import { Download, MapPinned, ShoppingBag } from 'lucide-react';
import { OrderView, OrderViewSkeleton } from '@/components/order/OrderView';
import { useOrder } from '@/components/order/useOrder';
import { Button, buttonClasses } from '@/components/ui/Button';
import NotFound from './NotFound';

export default function OrderSuccess() {
  const { id } = useParams();
  const order = useOrder(id);

  if (order === undefined) return <OrderViewSkeleton />;
  if (order === null) return <NotFound />;

  return (
    <OrderView
      order={order}
      celebrate
      actions={
        <>
          <Link to={`/orders/${order.id}`} className={buttonClasses('primary', 'lg')}>
            <MapPinned className="h-4 w-4" aria-hidden /> Track order
          </Link>
          <Link to="/" className={buttonClasses('secondary', 'lg')}>
            <ShoppingBag className="h-4 w-4" aria-hidden /> Continue shopping
          </Link>
          <Button variant="ghost" size="lg" onClick={() => window.print()}>
            <Download className="h-4 w-4" aria-hidden /> Download invoice
          </Button>
        </>
      }
    />
  );
}
