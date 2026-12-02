import { useData } from '../../context/DataContext';
import LoadingState from './LoadingState';

/* eslint-disable react/prop-types */
const TableEmptyState = ({
  colSpan,
  emptyMessage,
  label = 'Cargando...',
  className = 'py-8 text-center text-sm text-slate-400',
}) => {
  const { cargaInicialCompleta } = useData();

  return (
    <tr>
      <td colSpan={colSpan} className={cargaInicialCompleta ? className : 'p-0'}>
        {cargaInicialCompleta
          ? emptyMessage
          : <LoadingState label={label} className="min-h-[6rem]" />}
      </td>
    </tr>
  );
};

export default TableEmptyState;
