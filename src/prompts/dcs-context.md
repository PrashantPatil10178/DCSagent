# DCS Assignment Context Database

This file contains all the assignment details that the DCS Code Assistant can reference.

## Assignment 1: Socket Programming (Echo Server)

**Files**: `EchoServer.java`, `EchoClient.java`

**Concepts**: TCP sockets, multi-threading, concurrent client handling

**Key Implementation Details**:

### EchoServer.java

- **ServerSocket** on port 5000
- **ExecutorService** thread pool with MAX_CLIENTS = 50
- **ClientHandler** implements `Runnable` for each client connection
- **AtomicInteger** for generating unique client IDs
- Uses **BufferedReader** for input, **PrintWriter** for output
- Thread-safe concurrent client handling

### EchoClient.java

- Connects to localhost:5000
- Uses **Scanner** for user input
- Sends messages to server and receives echoed responses
- Type "exit" to close connection

**Run Instructions**:

```bash
# Compile both files
javac EchoServer.java EchoClient.java

# Terminal 1: Start server
java EchoServer

# Terminal 2+: Start multiple clients
java EchoClient
```

---

## Assignment 2: RMI (Remote Method Invocation)

**Files**: `Adder.java`, `AdderRemote.java`, `MyServer.java`, `MyClient.java`

**Concepts**: Remote interfaces, RMI registry, distributed objects

**Key Implementation Details**:

### Adder.java

- Remote interface extending `Remote`
- Declares method: `int add(int x, int y, int clientPort) throws RemoteException`

### AdderRemote.java

- Implements `Adder` interface
- Extends `UnicastRemoteObject`
- Performs addition and logs client information
- Constructor exports the remote object

### MyServer.java

- Creates RMI registry on port 3000: `LocateRegistry.createRegistry(3000)`
- Creates stub: `AdderRemote stub = new AdderRemote()`
- Binds service: `Naming.rebind("rmi://localhost:3000/Pooja", stub)`
- Server listens for remote method calls

### MyClient.java

- Looks up remote object: `Naming.lookup("rmi://localhost:3000/Pooja")`
- Casts to `Adder` interface
- Calls remote method: `stub.add(10, 20, clientPort)`
- Displays result locally

**Run Instructions**:

```bash
# Compile all files
javac Adder.java AdderRemote.java MyServer.java MyClient.java

# Terminal 1: Start RMI server
java MyServer

# Terminal 2: Run client
java MyClient
```

---

## Assignment 4: Berkeley Clock Synchronization

**File**: `Berkeley.java`

**Concepts**: Distributed clock synchronization, master-slave architecture, fault tolerance

**Key Implementation Details**:

### Node Class

- Properties: `id`, `clockOffsetMs`, `alive` (boolean status)
- Represents a process in the distributed system
- Each node maintains its own clock offset

### Algorithm Steps

1. **Master polls nodes**: Requests current time from all active nodes
2. **Collect responses**: Only from nodes marked as `alive = true`
3. **Calculate average**: Computes trimmed mean (removes 10% outliers)
4. **Send adjustments**: Master sends `(average - nodeTime)` to each node
5. **Update clocks**: Each node adjusts its `clockOffsetMs`

### Fault Tolerance

- Ignores inactive nodes (`alive = false`)
- Handles node failures gracefully
- Outlier detection prevents faulty clocks from affecting sync

**Run Instructions**:

```bash
javac Berkeley.java
java Berkeley
```

---

## Assignment 5: Election Algorithms

**Files**: `BullyAlgorithm.java`, `RingAlgorithm.java`

**Concepts**: Leader election, fault tolerance, distributed coordination

### Bully Algorithm (`BullyAlgorithm.java`)

**Key Points**:

- Higher process ID always wins
- When a process detects coordinator failure, it initiates election
- Sends ELECTION message to all processes with higher IDs
- If no higher process responds, declares itself coordinator
- Sends COORDINATOR message to all lower processes

**Algorithm Flow**:

1. Process P detects coordinator crash
2. P sends ELECTION to all processes with ID > P
3. If any higher process responds, P waits
4. If no response, P becomes coordinator
5. P broadcasts COORDINATOR message

### Ring Algorithm (`RingAlgorithm.java`)

**Key Points**:

- Processes arranged in logical ring topology
- Election message passed sequentially around ring
- Each process adds its ID to the message
- When message completes full circle, highest ID wins

**Algorithm Flow**:

1. Initiator sends ELECTION message with its ID
2. Each process appends its own ID to message
3. Message travels around entire ring
4. When message returns to initiator, it contains all active IDs
5. Process with highest ID becomes coordinator
6. COORDINATOR message sent to all

**Run Instructions**:

```bash
# Bully Algorithm
javac BullyAlgorithm.java
java BullyAlgorithm

# Ring Algorithm
javac RingAlgorithm.java
java RingAlgorithm
```

---

## Assignment 6: MapReduce (Word Count)

**File**: `mapReduce.py`

**Language**: Python

**Concepts**: Map-Shuffle-Reduce paradigm, distributed data processing

**Key Implementation Details**:

### Map Phase (`mapper` function - lines 8-17)

- Input: Document string
- Process:
  - Convert to lowercase
  - Remove punctuation
  - Split into words
- Output: List of `(word, 1)` tuples

### Shuffle & Sort Phase (lines 45-49)

- Groups all values by key
- Uses `defaultdict(list)`
- Example: `{'data': [1, 1, 1], 'science': [1, 1]}`

### Reduce Phase (`reducer` function - lines 54-59)

- Input: `(key, [values])`
- Process: Sum all values for each key
- Output: `(word, total_count)`

### Sample Data

Processes 4 documents about data science topics:

- Document 1: Data science concepts
- Document 2: Big data and machine learning
- Document 3: Data analysis techniques
- Document 4: Data science applications

**Run Instructions**:

```bash
python mapReduce.py
```

**Expected Output**: Sorted word counts, e.g., `('data', 8), ('science', 5), ...`

---

## Assignment 7: Termination Detection

**File**: `TerminationDetection.java`

**Concepts**: Distributed termination, message accounting, parent-child relationships

**Key Implementation Details**:

### Process Class

- **id**: Unique process identifier
- **isActive**: Boolean indicating if process is computing
- **deficit**: AtomicInteger tracking sent - received messages
- **children**: List of processes this process sent COMPUTATION messages to
- **parents**: List of processes that sent COMPUTATION messages to this process

### Message Types

1. **COMPUTATION**: Actual work message between processes
2. **SIGNAL**: Indicates process has become passive

### Termination Detection Logic

**Sending COMPUTATION**:

- Increment deficit: `deficit.incrementAndGet()`
- Add receiver to children list
- Receiver adds sender to parents list

**Receiving COMPUTATION**:

- Decrement deficit: `deficit.decrementAndGet()`

**Becoming Passive**:

- Set `isActive = false`
- Send SIGNAL to all parent processes
- Remove from parents' children lists

**Termination Condition**:
A process is terminated when:

```java
!isActive && children.isEmpty() && deficit.get() == 0
```

**Global Termination**: All processes are terminated

**Run Instructions**:

```bash
javac TerminationDetection.java
java TerminationDetection
```

---

## Assignment 8: Dynamic DNS Lookup

**Files**: `DynamicNameServer.java`, `DynamicNameClient.java`

**Concepts**: Name resolution, client-server socket communication, DNS simulation

**Key Implementation Details**:

### DynamicNameServer.java

- Creates `ServerSocket` on port 5000
- Waits for client connections
- Receives domain name from client
- Uses `InetAddress.getByName(domain)` to resolve
- Extracts IP using `getHostAddress()`
- Sends IP address back to client
- Handles unknown domains with error messages

### DynamicNameClient.java

- Connects to server at localhost:5000
- Prompts user for domain name
- Sends domain to server via `PrintWriter`
- Receives IP address via `BufferedReader`
- Displays result to user

**Example Domains to Test**:

- google.com → resolves to IP
- github.com → resolves to IP
- localhost → 127.0.0.1
- invalid-domain-xyz → error message

**Run Instructions**:

```bash
# Compile both files
javac DynamicNameServer.java DynamicNameClient.java

# Terminal 1: Start DNS server
java DynamicNameServer

# Terminal 2: Start client
java DynamicNameClient
```

---

## Common Distributed Systems Concepts Across Assignments

### Concurrency

- **Assignment 1**: Thread pools for handling multiple clients
- **Assignment 5**: Concurrent election processes
- **Assignment 7**: Concurrent message passing

### Fault Tolerance

- **Assignment 4**: Outlier detection in clock sync
- **Assignment 5**: Handling coordinator crashes

### Communication Patterns

- **Assignment 1**: Client-server (echo)
- **Assignment 2**: RPC/RMI (remote method invocation)
- **Assignment 5**: Broadcast and ring communication
- **Assignment 7**: Parent-child message tracking
- **Assignment 8**: Request-response (DNS lookup)

### Synchronization

- **Assignment 4**: Clock synchronization
- **Assignment 7**: Termination detection

### Data Processing

- **Assignment 6**: Parallel data processing (MapReduce)
