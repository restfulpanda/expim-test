from app.application.fifo import rebuild_fifo
from app.application.ports import Storage


def reset_demo(storage: Storage) -> None:
    """Данные из ТЗ вместе с распределениями. Так же наполняется новая база."""
    with storage.transaction():
        storage.restore_demo_facts()
        rebuild_fifo(storage, [p.id for p in storage.products.list_all()])
