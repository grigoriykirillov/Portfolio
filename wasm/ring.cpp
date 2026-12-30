#include "config.hpp"
#include <circular_buffer.hpp>
#include <cstddef>

namespace {
// The fixed-size buffer allocates once per Wasm instance, including one spare slot.
struct Storage {
    using value_type = unsigned;

    unsigned* allocate(std::size_t count) {
        static unsigned slots[capacity + 1];
        if (count > capacity + 1) {
            __builtin_trap();
        }
        return slots;
    }

    void deallocate(unsigned*, std::size_t) noexcept {}
};

using Ring = circular_buffer<unsigned, false, Storage>;

Ring& ring() {
    static Ring instance(capacity);
    return instance;
}

unsigned tail = initialHead;
} // namespace

extern "C" {
void push() {
    ring().push_back(tail);
    tail = (tail + 1) % capacity;
}

void pop() {
    if (!ring().empty()) {
        ring().pop_front();
    }
}

void reset(unsigned count) {
    ring().clear();
    tail = initialHead;
    for (unsigned i = 0; i < count && i < capacity; ++i) {
        push();
    }
}

unsigned head() {
    return ring().empty() ? tail : ring().front();
}

unsigned size() {
    return ring().size();
}

unsigned ring_capacity() {
    return capacity;
}

// A Wasm trap hands control to the TypeScript fallback without an exception runtime.
// NOLINTNEXTLINE(bugprone-reserved-identifier) Required C++ ABI symbol.
void* __cxa_allocate_exception(std::size_t) noexcept {
    __builtin_trap();
}
}
