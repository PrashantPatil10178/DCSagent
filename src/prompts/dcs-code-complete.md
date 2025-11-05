# DCS Assignment Complete Code Database

This file contains the FULL source code for all 8 DCS assignments that the assistant can reference and provide to users.

---

## Assignment 1: Socket Programming (Echo Server)

### Overview

- **Topic**: TCP Socket Programming with Multi-threading
- **Files**: `EchoServer.java`, `EchoClient.java`
- **Concepts**: TCP sockets, thread pools, concurrent client handling

### EchoServer.java

```java
import java.io.*;
import java.net.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;
public class EchoServer {
private static final int PORT = 5000;
private static final int MAX_CLIENTS = 50;
// To assign unique IDs to clients (Client 1, 2, 3...)
private static AtomicInteger clientCounter = new AtomicInteger(0);
public static void main(String[] args) {
ExecutorService clientPool = Executors.newFixedThreadPool(MAX_CLIENTS);
try (ServerSocket serverSocket = new ServerSocket(PORT)) {
System.out.println("Echo Server started on port " + PORT);
while (true) {
Socket clientSocket = serverSocket.accept();
int clientId = clientCounter.incrementAndGet(); // Assign unique client number
System.out.println("Client " + clientId + " connected: " +
clientSocket.getInetAddress() + ":" + clientSocket.getPort());
clientPool.execute(new ClientHandler(clientId, clientSocket));
}
} catch (IOException e) {
System.err.println("Server error: " + e.getMessage());
} finally {
clientPool.shutdown();
}
}
}
class ClientHandler implements Runnable {
private final int clientId;
private final Socket socket;
public ClientHandler(int clientId, Socket socket) {
this.clientId = clientId;
this.socket = socket;
}
@Override
public void run() {
try (
BufferedReader in = new BufferedReader(new InputStreamReader(socket.getInputStream()));
PrintWriter out = new PrintWriter(socket.getOutputStream(), true)) {
String message;
while ((message = in.readLine()) != null) {
System.out.println("Received from Client " + clientId + ": \"" + message + "\"");
out.println("Echo from server: " + message);
}
} catch (IOException e) {
System.err.println("Client " + clientId + " error: " + e.getMessage());
} finally {
try {
System.out.println("Client " + clientId + " disconnected (" + socket.getInetAddress() + ")");
socket.close();
} catch (IOException e) {
System.err.println("Error closing Client " + clientId + " socket: " + e.getMessage());
}
}
}
}
```

### EchoClient.java

```java
import java.io.*;
import java.net.*;
public class EchoClient {
private static final String SERVER_ADDRESS = "localhost";
private static final int SERVER_PORT = 5000;
public static void main(String[] args) {
try (
Socket socket = new Socket(SERVER_ADDRESS, SERVER_PORT);
BufferedReader console = new BufferedReader(new InputStreamReader(System.in));
BufferedReader in = new BufferedReader(new InputStreamReader(socket.getInputStream()));
PrintWriter out = new PrintWriter(socket.getOutputStream(), true)) {
System.out.println("Connected to Echo Server at " + SERVER_ADDRESS + ":" + SERVER_PORT);
System.out.println("Type message (type 'exit' to quit):");
String userInput;
while (true) {
System.out.print("You: ");
userInput = console.readLine();
if (userInput == null || "exit".equalsIgnoreCase(userInput.trim())) {
System.out.println("Disconnecting from server...");
break;
}
out.println(userInput); // send to server
String response = in.readLine(); // read server echo
if (response == null) {
System.out.println("Server closed the connection.");
break;
}
System.out.println("Server: " + response);
}
} catch (UnknownHostException e) {
System.err.println("Unknown server: " + SERVER_ADDRESS);
} catch (IOException e) {
System.err.println("I/O error: " + e.getMessage());
}
}
}
```

### Run Instructions

```bash
Javac EchoServer.java EchoClient.java
Java EchoServer.java
# In another terminal:
java EchoClient
```

---

## Assignment 2: RMI (Remote Method Invocation)

### Overview

- **Topic**: Remote Method Invocation
- **Files**: `Adder.java`, `AdderRemote.java`, `MyServer.java`, `MyClient.java`
- **Concepts**: Remote interfaces, RMI registry, distributed objects

### Adder.java

```java
import java.rmi.*;
public interface Adder extends Remote {
public int add(int x, int y, int clientPort) throws RemoteException;
}
```

### AdderRemote.java

```java
import java.rmi.*;
import java.rmi.server.*;
public class AdderRemote extends UnicastRemoteObject implements Adder {
AdderRemote() throws RemoteException {
super();
}
public int add(int x, int y, int clientPort) {
int sum = x + y;
try {
String clientHost = RemoteServer.getClientHost();
System.out.println("Client [" + clientHost + ":" + clientPort + "] requested: " + x + " + " + y);
System.out.println("Sum is: " + sum);
} catch (Exception e) {
System.out.println("Could not fetch client host. Request: " + x + " + " + y + " = " + sum);
}
return sum;
}
}
```

### MyServer.java

```java
import java.rmi.*;
import java.rmi.registry.*;
public class MyServer {
public static void main(String args[]) {
try {
Adder stub = new AdderRemote();
LocateRegistry.createRegistry(3000);
Naming.rebind("rmi://localhost:3000/Pooja", stub);
System.out.println("Server ready...");
} catch (Exception e) {
e.printStackTrace();
}
}
}
```

### MyClient.java

```java
import java.rmi.*;
import java.util.Scanner;
import java.net.*;
public class MyClient {
public static void main(String args[]) {
try {
Adder stub = (Adder) Naming.lookup("rmi://localhost:3000/Pooja");
Scanner sc = new Scanner(System.in);
System.out.print("Enter first number: ");
int a = sc.nextInt();
System.out.print("Enter second number: ");
int b = sc.nextInt();
// Get the local port for differentiation
Socket tempSocket = new Socket("localhost", 3000);
int clientPort = tempSocket.getLocalPort();
tempSocket.close();
int result = stub.add(a, b, clientPort);
System.out.println("Sum from server: " + result);
sc.close();
} catch (Exception e) {
System.out.println("Error: " + e);
}
}
}
```

### Run Instructions

```bash
# Step 1: Compile all files
javac Adder.java AdderRemote.java MyServer.java MyClient.java

# Step 2: Start the server (creates RMI Registry)
java MyServer

# Step 3: In new terminal, run client
java MyClient

# Step 4: Run multiple clients in different terminals to test
# Step 5: Stop server with Ctrl+C
```

---

## Assignment 4: Berkeley Clock Synchronization

### Overview

- **Topic**: Berkeley Clock Synchronization Algorithm
- **File**: `Berkeley.java`
- **Package**: `fourth_updated`
- **Concepts**: Distributed clock sync, master-slave, fault tolerance

### Berkeley.java

```java
package fourth_updated;
import java.util.*;
import java.text.SimpleDateFormat;  // For time formatting

class Node {
    final int id;
    long clockOffsetMs;
    boolean alive = true;

    Node(int id, long offsetMs) {
        this.id = id;
        this.clockOffsetMs = offsetMs;
    }

    long currentTime() {
        return System.currentTimeMillis() + clockOffsetMs;
    }
}

public class Berkeley {
    // Helper function to format milliseconds into HH:mm:ss
    static String formatTime(long ms) {
        SimpleDateFormat sdf = new SimpleDateFormat("HH:mm:ss");
        return sdf.format(new Date(ms));
    }

    public static void main(String[] args) {
        // Create nodes with different offsets
        List<Node> nodes = new ArrayList<>();
        nodes.add(new Node(0, 0)); // master
        nodes.add(new Node(1, 500));    // +0.5 sec
        nodes.add(new Node(2, -800));   // -0.8 sec
        nodes.add(new Node(3, 1200));   // +1.2 sec
        nodes.add(new Node(4, -300));   // -0.3 sec

        // Optional: mark some as failed
        // nodes.get(3).alive = false;

        // Master polls all alive slaves for their time
        Node master = nodes.get(0);
        List<Long> samples = new ArrayList<>();

        for (Node n : nodes) {
            if (!n.alive) continue;
            samples.add(n.currentTime());
        }

        // Compute average excluding outliers (simple trimmed mean)
        Collections.sort(samples);
        int trim = Math.max(0, samples.size() / 10);
        List<Long> trimmed = samples.subList(trim, samples.size() - trim);

        long sum = 0;
        for (long t : trimmed) sum += t;
        long avg = sum / trimmed.size();

        System.out.println("--------------------------------------------------");
        System.out.println(" Before Synchronization ");
        System.out.println("--------------------------------------------------");
        for (Node n : nodes) {
            if (n.alive)
                System.out.printf("Node %d Time: %s (Offset: %d ms)%n",
                        n.id, formatTime(n.currentTime()), n.clockOffsetMs);
            else
                System.out.printf("Node %d is inactive%n", n.id);
        }

        // Send adjustments (avg - nodeTime)
        for (Node n : nodes)
            if (n.alive) {
                long adjust = avg - n.currentTime();
                n.clockOffsetMs += adjust;
            }

        System.out.println("\n--------------------------------------------------");
        System.out.println(" After Synchronization ");
        System.out.println("--------------------------------------------------");
        for (Node n : nodes) {
            if (n.alive)
                System.out.printf("Node %d Time: %s (Offset: %d ms)%n",
                        n.id, formatTime(n.currentTime()), n.clockOffsetMs);
            else
                System.out.printf("Node %d is inactive%n", n.id);
        }

        System.out.println("--------------------------------------------------");
        System.out.println("Average (Reference) Time: " + formatTime(avg));
        System.out.println("--------------------------------------------------");
    }
}
```

### Run Instructions

```bash
# Ensure file is saved in directory named 'fourth_updated'
# From parent directory, compile:
javac fourth_updated/Berkeley.java

# From same parent directory, run:
java fourth_updated.Berkeley
```

---

## Assignment 5: Election Algorithms

### Overview

- **Topic**: Bully and Ring Election Algorithms
- **Files**: `BullyAlgorithm.java`, `RingElection.java`
- **Concepts**: Leader election, fault tolerance

### BullyAlgorithm.java

```java
import java.util.*;
class Process {
int id;
boolean active;
Process(int id) {
this.id = id;
this.active = true;
}
}
public class BullyAlgorithm {
static Process[] processes;
static int coordinator;
public static void main(String[] args) {
Scanner sc = new Scanner(System.in);
System.out.print("Enter number of processes: ");
int n = sc.nextInt();
processes = new Process[n];
for (int i = 0; i < n; i++) {
processes[i] = new Process(i + 1);
}
coordinator = n; // Highest ID is coordinator initially
System.out.println("Process " + coordinator + " is the coordinator.");
while (true) {
System.out.println("\n1. Crash process");
System.out.println("2. Recover process");
System.out.println("3. Start election");
System.out.println("4. Exit");
System.out.print("Enter choice: ");
int ch = sc.nextInt();
switch (ch) {
case 1:
System.out.print("Enter process to crash: ");
int crash = sc.nextInt();
processes[crash - 1].active = false;
if (crash == coordinator) System.out.println("Coordinator crashed!");
break;
case 2:
System.out.print("Enter process to recover: ");
int recover = sc.nextInt();
processes[recover - 1].active = true;
System.out.println("Process " + recover + " recovered.");
// On recovery, start election
startElection(recover);
break;
case 3:
System.out.print("Enter process initiating election: ");
int initiator = sc.nextInt();
startElection(initiator);
break;
case 4:
System.out.println("Exiting...");
System.exit(0);
}
}
}
static void startElection(int initiator) {
System.out.println("Election initiated by Process " + initiator);
int newCoordinator = -1;
for (int i = initiator; i < processes.length; i++) {
if (processes[i].active) {
System.out.println("Process " + (i + 1) + " responded OK");
newCoordinator = i + 1;
}
}
if (newCoordinator == -1)
newCoordinator = initiator;
coordinator = newCoordinator;
System.out.println("Process " + coordinator + " becomes the new coordinator.");
}
}
```

### RingElection.java

```java
import java.util.*;

class Process {
    int index;
    int id;
    boolean isActive;

    public Process(int index, int id) {
        this.index = index;
        this.id = id;
        this.isActive = true;
    }
}

public class RingElection {
    static Scanner sc = new Scanner(System.in);
    static List<Process> ring = new ArrayList<>();

    public static void main(String[] args) {
        System.out.print("Enter number of processes: ");
        int n = sc.nextInt();

        for (int i = 0; i < n; i++) {
            System.out.print("Enter ID for process " + i + ": ");
            int id = sc.nextInt();
            ring.add(new Process(i, id));
        }

        // Simulate coordinator failure: deactivate last process
        ring.get(n - 1).isActive = false;
        System.out.println("Process " + ring.get(n - 1).id + " is set as inactive (coordinator down)");

        while (true) {
            System.out.println("\nMenu:\n1. Start Election\n2. Exit");
            int choice = sc.nextInt();

            if (choice == 1) {
                System.out.print("Enter initiator process ID: ");
                int initiatorId = sc.nextInt();
                startElection(initiatorId);
            } else {
                break;
            }
        }
    }

    static void startElection(int initiatorId) {
        int n = ring.size();
        int initiatorIndex = -1;

        // Find initiator index
        for (int i = 0; i < n; i++) {
            if (ring.get(i).id == initiatorId && ring.get(i).isActive) {
                initiatorIndex = i;
                break;
            }
        }

        if (initiatorIndex == -1) {
            System.out.println("Invalid initiator or process is inactive.");
            return;
        }

        System.out.println("Election initiated by Process " + initiatorId);

        List<Integer> electionIds = new ArrayList<>();
        int currentIndex = initiatorIndex;

        do {
            Process p = ring.get(currentIndex);
            if (p.isActive) {
                System.out.println("Process " + p.id + " received election message.");
                electionIds.add(p.id);
            }
            currentIndex = (currentIndex + 1) % n;
        } while (currentIndex != initiatorIndex);

        int newCoordinatorId = Collections.max(electionIds);
        System.out.println("Election complete. New coordinator is Process " + newCoordinatorId);

        // Announce coordinator
        currentIndex = initiatorIndex;
        do {
            Process p = ring.get(currentIndex);
            if (p.isActive) {
                System.out.println("Process " + p.id + " notified: New coordinator is Process " + newCoordinatorId);
            }
            currentIndex = (currentIndex + 1) % n;
        } while (currentIndex != initiatorIndex);
    }
}
```

### Run Instructions

```bash
# Bully Algorithm
Javac BullyAlgorithm.java
Java BullyAlgorithm

# Ring Election
Javac RingElection.java
Java RingElection
```

---

## Assignment 6: MapReduce (Word Count - Python)

### Overview

- **Topic**: MapReduce paradigm for word counting
- **File**: `mapReduce.py`
- **Language**: Python
- **Concepts**: Map, Shuffle/Sort, Reduce phases

### mapReduce.py

```python
import sys
from collections import defaultdict
import re
# --- Step 1: Mapper Function ---
def mapper(document):
"""
Reads a document, cleans it, and emits (word, 1) for each word.
"""
# Normalize the text: lowercase and remove punctuation
text = document.lower()
text = re.sub(r'[^\w\s]', '', text)  # Removes anything that is not a word character or whitespace
words = text.split()
for word in words:
if word:  # Ensure the word is not empty
yield (word, 1)
# --- Step 3: Reducer Function ---
def reducer(key, values):
"""
Sums the values for a given key.
"""
total = sum(values)
yield (key, total)
# --- Main Program to Simulate the MapReduce Flow ---
if __name__ == '__main__':
# A large collection of documents (represented as a list of strings)
documents = [
"Data science is the future of technology and business intelligence.",
"Machine learning algorithms can analyze massive amounts of data efficiently.",
"Big data analytics helps companies make better business decisions.",
"Python programming is essential for data science and machine learning projects."
]
print("--- Input Documents ---")
for doc in documents:
print(f"- {doc}")
print("\n" + "="*30 + "\n")
# --- MAP PHASE ---
print("--- 1. Map Phase ---")
mapped_pairs = []
for doc in documents:
# For each document, we run the mapper and extend our list of intermediate pairs
for pair in mapper(doc):
mapped_pairs.append(pair)
print(f"  Mapper output: {pair}")
print("\n" + "="*30 + "\n")
# --- SHUFFLE AND SORT PHASE ---
print("--- 2. Shuffle & Sort Phase (Grouping) ---")
shuffled_data = defaultdict(list)
for key, value in mapped_pairs:
shuffled_data[key].append(value)
for key, values in sorted(shuffled_data.items()):
print(f"  Grouped: ('{key}', {values})")
print("\n" + "="*30 + "\n")
# --- REDUCE PHASE ---
# The reducer is called for each unique key.
print("--- 3. Reduce Phase ---")
final_counts = {}
for key, values in sorted(shuffled_data.items()):
for result_key, result_value in reducer(key, values):
final_counts[result_key] = result_value
print(f"  Reducer output: ('{result_key}', {result_value})")
print("\n" + "="*30 + "\n")
# --- FINAL OUTPUT ---
print("--- Final Word Count Results ---")
# Sort final results by count (descending) for better readability
sorted_results = sorted(final_counts.items(), key=lambda item: item[1], reverse=True)
for word, count in sorted_results:
print(f"{word:<15} {count}")
```

### Run Instructions

```bash
python mapReduce.py
```

---

## Assignment 7: Termination Detection

### Overview

- **Topic**: Distributed Termination Detection
- **File**: `TerminationDetection.java`
- **Concepts**: Message accounting, parent-child relationships, deficit tracking

### TerminationDetection.java

```java
import java.util.ArrayList;
import java.util.List;
import java.util.Random;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicInteger;
public class TerminationDetection {
private static ConcurrentLinkedQueue<Message> messageQueue = new ConcurrentLinkedQueue<>();
private static AtomicBoolean terminated = new AtomicBoolean(false);
private static Random random = new Random();
static class Message {
int senderId;
int receiverId;
String type;
Message(int senderId, int receiverId, String type) {
this.senderId = senderId;
this.receiverId = receiverId;
this.type = type;
}
}
static class Process extends Thread {
private int id;
private boolean isActive;
private AtomicInteger deficit;
private List<Integer> children; // CHILDREN (who I sent COMP to)
private List<Integer> parents; // *** NEW: PARENTS (who sent COMP to me)
private boolean isInitiator;
public Process(int id, boolean isInitiator) {
this.id = id;
this.isActive = true;
this.deficit = new AtomicInteger(0);
this.children = new ArrayList<>();
this.parents = new ArrayList<>(); // *** NEW ***
this.isInitiator = isInitiator;
}
@Override
public void run() {
if (isInitiator)
sendMessages();
while (!terminated.get()) {
if (isActive) {
try {
Thread.sleep(100);
} catch (InterruptedException e) {
}
if (random.nextDouble() < 0.7) {
becomePassive();
} else {
sendMessages();
}
} else {
processMessages();
}
if (isInitiator && !isActive && children.isEmpty() && deficit.get() == 0) {
terminated.set(true);
System.out.println("Process " + id + " detected termination.");
return;
}
}
}
private void sendMessages() {
int numMessages = random.nextInt(2);
for (int i = 0; i < numMessages; i++) {
int receiverId = random.nextInt(5);
if (receiverId != id) {
deficit.incrementAndGet();
synchronized (children) {
children.add(receiverId);
}
messageQueue.add(new Message(id, receiverId, "COMPUTATION"));
System.out.println("Process " + id + " sent COMPUTATION to Process " +
receiverId);
}
}
}
private void processMessages() {
Message msg = messageQueue.poll();
if (msg != null && msg.receiverId == id) {
if (msg.type.equals("COMPUTATION")) {
isActive = true;
synchronized (parents) {
parents.add(msg.senderId);
} // *** FIX 1: Add PARENT ***
System.out.println("Process " + id + " received COMPUTATION from Process "
+ msg.senderId);
} else if (msg.type.equals("SIGNAL")) {
deficit.decrementAndGet();
synchronized (children) {
children.remove(Integer.valueOf(msg.senderId));
}
System.out.println("Process " + id + " received SIGNAL from Process " +
msg.senderId);
}
} else if (msg != null) {
messageQueue.add(msg);
}
}
private void becomePassive() {
isActive = false;
System.out.println("Process " + id + " became passive.");
// *** FIX 2: Send SIGNAL to PARENTS (not children!) ***
synchronized (parents) {
for (Integer parentId : parents) {
messageQueue.add(new Message(id, parentId, "SIGNAL"));
System.out.println("Process " + id + " sent SIGNAL to Process " + parentId);
}
}
}
private boolean checkTermination() {
return !isActive && children.isEmpty() && deficit.get() == 0;
}
}
private static final int processCount = 5;
public static void main(String[] args) {
Process[] processes = new Process[processCount];
for (int i = 0; i < processCount; i++) {
processes[i] = new Process(i, i == 0);
processes[i].start();
}
for (Process p : processes) {
try {
p.join();
} catch (InterruptedException e) {
}
}
System.out.println("All processes have terminated.");
}
}
```

### Run Instructions

```bash
Javac TerminationDetection.java
Java TerminationDetection
```

---

## Assignment 8: Dynamic Name Server (DNS Lookup)

### Overview

- **Topic**: DNS domain name resolution
- **Files**: `DynamicNameServer.java`, `DynamicNameClient.java`
- **Concepts**: Name resolution, client-server sockets, InetAddress

### DynamicNameServer.java

```java
import java.io.*;
import java.net.*;
public class DynamicNameServer {
public static void main(String[] args) {
final int PORT = 5000; // You can change this if needed
try (ServerSocket serverSocket = new ServerSocket(PORT)) {
System.out.println("Name Server started on port " + PORT);
while (true) {
Socket socket = serverSocket.accept();
System.out.println("Client connected: " + socket.getInetAddress());
BufferedReader in = new BufferedReader(new InputStreamReader(socket.getInputStream()));
PrintWriter out = new PrintWriter(socket.getOutputStream(), true);
String domain = in.readLine();
if (domain == null || domain.trim().isEmpty()) {
out.println("Invalid domain name.");
continue;
}
try {
InetAddress inetAddress = InetAddress.getByName(domain);
String resolvedIP = inetAddress.getHostAddress();
System.out.println("Resolved " + domain + " -> " + resolvedIP);
out.println("Resolved IP Address: " + resolvedIP);
} catch (UnknownHostException e) {
System.out.println("Could not resolve domain: " + domain);
out.println("Error: Could not resolve domain " + domain);
}
socket.close();
}
} catch (IOException e) {
System.err.println("Server Error: " + e.getMessage());
e.printStackTrace();
}
}
}
```

### DynamicNameClient.java

```java
import java.io.*;
import java.net.*;
public class DynamicNameClient {
public static void main(String[] args) {
final String SERVER_IP = "localhost"; // Change if running on another machine
final int SERVER_PORT = 5000;
try (Socket socket = new Socket(SERVER_IP, SERVER_PORT);
BufferedReader userInput = new BufferedReader(new InputStreamReader(System.in));
BufferedReader in = new BufferedReader(new InputStreamReader(socket.getInputStream()));
PrintWriter out = new PrintWriter(socket.getOutputStream(), true)) {
System.out.print("Enter domain name (e.g., www.google.com): ");
String domain = userInput.readLine();
out.println(domain); // Send domain to server
String response = in.readLine(); // Receive resolved IP
System.out.println("Server Response: " + response);
} catch (IOException e) {
System.err.println("Client Error: " + e.getMessage());
e.printStackTrace();
}
}
}
```

### Run Instructions

```bash
# Terminal 1: Compile both files
javac DynamicNameServer.java DynamicNameClient.java

# Terminal 1: Start server
java DynamicNameServer

# Terminal 2: Start client
java DynamicNameClient
```

---

## Summary

The DCS Code Assistant has full access to all source code for these 8 assignments and can:

1. Provide complete code when asked
2. Explain specific implementations
3. Answer questions about how code works
4. Give run instructions
5. Help debug issues
6. Explain distributed systems concepts through the code
