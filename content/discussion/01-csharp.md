# C# language & OOP

### 7 | Value types vs reference types | q7 | - | R:4:net
@part
@answer
A value type variable holds the data itself and assignment copies it. A reference type variable holds a reference, so two variables can see the same object.

- `struct`, `enum`, primitives are value types; `class`, arrays, `string`, delegates are reference types.
- "Value types live on the stack" is wrong as a rule: a struct field inside a class lives on the heap.
- Boxing a struct to `object` or an interface allocates.
- Prefer small, immutable structs; `record struct` gives value equality.

### 101 | What are covariance and contravariance? | q | - | R:1:cs | senior
@part
@answer
Variance lets a generic type be used with a more derived or less derived type argument. **Covariant** (`out T`): `IEnumerable<string>` works as `IEnumerable<object>`. **Contravariant** (`in T`): `Action<object>` works as `Action<string>`.
@detail
It applies only to interfaces and delegates, and only for reference types. `out` means T is only returned; `in` means T is only consumed. `List<T>` is invariant because it does both. Arrays are covariant for historical reasons, which can throw `ArrayTypeMismatchException` at run time.
@topics Generics; in and out modifiers; Delegates; Type safety

### 102 | How do you write one method for many value types without boxing? | q | - | R:1:cs | senior
@part
@answer
Use a generic method with a constraint, such as `where T : struct, IComparable<T>`. The JIT creates specialized code per value type, so calls through the constraint do not box.
@detail
A parameter typed as `IComparable` would box every value. With generic math you can write `T Sum<T>(ReadOnlySpan<T> values) where T : INumber<T>`. Also prefer `EqualityComparer<T>.Default` over `object.Equals`.
@topics Generics and constraints; Boxing; JIT specialization; Generic math

### 103 | What are the security risks of reflection? | q | - | R:1:cs | senior
@part
@answer
Reflection can read and change private members, bypassing encapsulation, and creating types from user-supplied names can execute unintended code.
@detail
Never build a type name from untrusted input, for example in polymorphic deserialization; use an allow-list. Private is a design boundary, not a security one. Trimming and Native AOT restrict reflection because unused members are removed.
@topics Reflection; Insecure deserialization; Trimming and AOT

### 104 | What are the benefits and costs of reflection? | q | - | R:1:cs | senior
@part
@answer
It enables discovery at run time: DI containers, serializers, ORMs and test runners. The costs are speed, allocations, lost compile-time checking and trouble with trimming.
@detail
Mitigate by caching `MethodInfo`, compiling delegates, or replacing reflection with **source generators** (System.Text.Json, logging), which move the work to build time.
@topics Reflection; Source generators; Performance; Delegates

### 105 | Abstract class or interface for domain contracts, considering versioning? | q | - | R:1:cs | senior
@part
@answer
Use an interface for a capability many unrelated types implement, an abstract class when implementations share state or invariants.
@detail
Adding an abstract member breaks every subclass; adding a virtual member does not. Adding an interface member breaks implementers unless it has a default implementation. A class can implement many interfaces but inherit one class. Prefer small interfaces and composition.
@topics Interfaces; Abstract classes; Default interface members; Binary compatibility

### 106 | Class or struct for passing large data around? | q | - | R:1:cs | senior
@part
@answer
Usually a class, since only a reference is copied. A large struct is copied on every pass unless passed with `in` or `ref`.
@detail
Structs suit small, immutable values and arrays where locality matters. Calling a member on a non-readonly struct through `in` creates a defensive copy, so declare `readonly struct`. Measure before optimizing.
@topics Value vs reference types; in and ref parameters; readonly struct; Memory locality

### 107 | How does Dictionary handle hash collisions? | q | - | R:1:cs | senior
@part
@answer
.NET's `Dictionary` uses chaining: a bucket points into an entries array, and colliding entries link to each other. `Equals` picks the right one.
@detail
Lookups are O(1) on average and O(n) if every key collides, so `GetHashCode` quality matters. It resizes when full. String hashing is randomized per process to resist collision attacks, so never persist a hash code.
@topics Hash tables; GetHashCode and Equals; Load and resizing; Hash flooding

### 108 | Abstract class vs interface: what is the key difference? | q | - | R:3:cs
@part
@answer
An abstract class can hold state and constructors and allows single inheritance. An interface declares a contract, holds no instance state, and can be implemented many times.
@detail
Since C# 8 interfaces may provide default implementations, but still no instance fields. Example: `Stream` is an abstract class with shared behavior; `IDisposable` is a capability.
@topics OOP; Inheritance; Interfaces

### 109 | When do you use the virtual keyword? | q | - | R:3:cs
@part
@answer
`virtual` lets a derived class `override` a member; the call is chosen by the object's run-time type.
@detail
`new` hides instead: the method called then depends on the variable's compile-time type. Avoid calling virtual members from constructors, because the override runs before the derived class is initialized. `sealed override` stops further overriding.
@topics Polymorphism; override vs new; sealed

### 110 | What is the difference between ref and out? | q | - | R:3:cs
@part
@answer
Both pass by reference. `ref` requires the variable to be initialized before the call; `out` requires the method to assign it before returning.
@detail
`out` is typical of `TryParse` patterns. `in` passes by reference read-only. None of them can be used in async or iterator method parameters.
@topics Parameter passing; TryParse pattern; in modifier

### 111 | const vs readonly? | q | - | R:2:cs
@part
@answer
`const` is a compile-time value baked into callers. `readonly` is assigned at declaration or in the constructor and read at run time.
@detail
Changing a public const in a library requires recompiling consumers, or they keep the old value. Use `static readonly` for values such as `TimeSpan` that cannot be const. A readonly reference can still point to a mutable object.
@topics Constants; Assembly versioning; Immutability

### 112 | Why use generics? | q | - | R:2:cs
@part
@answer
Reusable code with compile-time type safety, no casts and no boxing.
@detail
Compare `ArrayList` with `List<int>`. Know the constraints: `class`, `struct`, `new()`, base type, interface, `notnull`. .NET keeps generic types at run time (reified), unlike Java's erasure.
@topics Generics; Constraints; Boxing

### 113 | When should you override GetHashCode? | q | - | R:1:cs
@part
@answer
Whenever you override `Equals`: equal objects must return equal hash codes.
@detail
Base it on immutable fields; if a key mutates while in a dictionary it becomes unfindable. Use `HashCode.Combine`, or a `record`, which generates both.
@topics Equality contract; HashCode.Combine; Records

### 114 | Class vs struct: how do you choose? | q | - | R:2:cs
@part
@answer
Class by default. Struct for small, immutable values with value semantics, such as a point or a money amount.
@detail
Guideline: around 16 bytes, immutable, rarely boxed. Structs cannot inherit from other types, and `default` gives an all-zero instance that must be valid.
@topics Value semantics; default values; Design guidelines
