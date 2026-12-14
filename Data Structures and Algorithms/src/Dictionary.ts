function hash(s: string): number {
    let result = 0;

    for (let i = 0; i < s.length; i++) {
        const char = s.charCodeAt(i);
        result ^= char;
    }

    return result;
}

type LinkedList<T> = {
    value: T,
    next?: LinkedList<T>,
}

export default class Dictionary<TValue> {
    buckets: LinkedList<[string, TValue]>[] = [];

    capacity: number = 1;
    size: number = 0;

    set(key: string, value: TValue) {
        const h = hash(key);
        const bucket = h % this.capacity;
        const cell = this.buckets[bucket];

        if (cell === undefined) {
            this.buckets[bucket] = { value: [key, value] };
            this.size++;
            this.rehashIfNeeded();
            return;
        }

        let cur = cell;

        for (; cur.next !== undefined; cur = cur.next) {
            const [oldKey,] = cur.value;

            if (oldKey === key) {
                cur.value[1] = value;
                return;
            }
        }

        cur.next = { value: [key, value] };
        this.size++;

        this.rehashIfNeeded();
    }

    get(key: string) {
        const b = this.buckets[hash(key) % this.capacity];

        // if (b === undefined)
        //     return undefined;

        for (
            let cur = b;
            cur !== undefined;
            cur = cur.next
        ) {
            const [curKey, value] = cur.value;
            if (curKey === key)
                return value;
        }

        return undefined;
    }

    remove(key: string) {
        const i = hash(key) % this.capacity
        const b = this.buckets[i];

        if (b === undefined)
            return undefined;

        if (b.next === undefined) {
            const [curKey, value] = b.value;
            if (curKey === key) {
                delete this.buckets[i];
                this.size--;
                this.rehashIfNeeded();
                return value;
            }
        }

        for (
            let cur = b;
            cur.next !== undefined;
            cur = cur.next
        ) {
            const [curKey, value] = cur.next.value;
            if (curKey === key) {
                cur.next = cur.next.next;
                this.size--;
                this.rehashIfNeeded();
                return value;
            }
        }

        return undefined;
    }

    private rehashIfNeeded() {
        if (this.size / this.capacity > 0.7) {
            this.capacity <<= 1;
            this.rehash();
        }

        if (this.size / this.capacity < 0.2) {
            this.capacity >>= 1;
            this.rehash();
        }
    }

    private rehash() {
        const newBuckets = [];

        for (const b of this.buckets) {
            if (b === undefined)
                continue;

            const [key, ] = b.value;

            newBuckets[hash(key) % this.capacity] = b;
        }

        this.buckets = newBuckets;
    }
}
